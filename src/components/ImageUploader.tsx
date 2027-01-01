import React, { useRef, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, Lock, Trash2, UploadCloud } from 'lucide-react';
import type { Language, UploadedImageItem } from '../types';
import { analyzeImageQuality } from '../lib/imageQuality';
import { api } from '../lib/api';

interface ImageUploaderProps {
  engineId: string;
  language: Language;
  angleOptions: Array<{ value: string; label: string; labelHi: string }>;
  guideTips: string[];
  guideTipsHi: string[];
  images: UploadedImageItem[];
  onChange: (next: UploadedImageItem[]) => void;
  consentStore: boolean;
  onConsentChange: (val: boolean) => void;
  acceptVideoNote?: boolean;
}

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  engineId,
  language,
  angleOptions,
  guideTips,
  guideTipsHi,
  images,
  onChange,
  consentStore,
  onConsentChange,
  acceptVideoNote,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedAngle, setSelectedAngle] = useState(angleOptions[0]?.value || 'front');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tips = language === 'hi' ? guideTipsHi : guideTips;

  const extractVideoFrame = async (file: File): Promise<File> => {
    const url = URL.createObjectURL(file);
    try {
      const video = document.createElement('video');
      video.src = url;
      video.muted = true;
      video.playsInline = true;
      await new Promise<void>((resolve, reject) => {
        video.onloadeddata = () => resolve();
        video.onerror = () => reject(new Error('Could not decode video file.'));
      });
      video.currentTime = Math.min(1, video.duration / 2 || 0);
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
      });
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(960, video.videoWidth || 640);
      canvas.height = Math.round((canvas.width / Math.max(1, video.videoWidth || 640)) * (video.videoHeight || 480));
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Frame extraction failed'))), 'image/jpeg', 0.88);
      });
      return new File([blob], `${file.name}-frame.jpg`, { type: 'image/jpeg' });
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const additions: UploadedImageItem[] = [];
      for (const rawFile of Array.from(fileList)) {
        if (images.length + additions.length >= 6) break;

        let file = rawFile;
        if (acceptVideoNote && rawFile.type.startsWith('video/')) {
          file = await extractVideoFrame(rawFile);
        }

        if (!ALLOWED.has(file.type)) {
          setError(
            language === 'hi'
              ? 'केवल JPG, JPEG, PNG या WEBP छवियाँ समर्थित हैं।'
              : 'Only JPG, JPEG, PNG, and WEBP images (or short video frames in Body Language) are supported.'
          );
          continue;
        }
        if (file.size > 8 * 1024 * 1024) {
          setError(language === 'hi' ? 'फ़ाइल का आकार 8 MB से कम होना चाहिए।' : 'Each image must be under 8 MB.');
          continue;
        }

        const analyzed = await analyzeImageQuality(file);
        let storedServerId: string | undefined;

        if (consentStore) {
          try {
            const uploaded = await api.uploadImageWithConsent({
              file,
              engineId,
              angleLabel: selectedAngle,
              consentStore: true,
              qualityJson: JSON.stringify(analyzed.quality),
            });
            storedServerId = uploaded.id;
          } catch {
            // Non-blocking: image still available transiently in-memory
          }
        }

        additions.push({
          localId: crypto.randomUUID(),
          fileName: file.name,
          mimeType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
          sizeBytes: file.size,
          previewUrl: analyzed.previewUrl,
          dataBase64: analyzed.dataBase64,
          angleLabel: selectedAngle,
          quality: analyzed.quality,
          storedServerId,
        });
      }
      if (additions.length > 0) onChange([...images, ...additions]);
    } catch (err: any) {
      setError(err?.message || 'Failed to inspect image.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeImage = (localId: string) => {
    onChange(images.filter((img) => img.localId !== localId));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl p-4 space-y-2" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold-bright)' }}>
          <Camera className="w-4 h-4" />
          <span>{language === 'hi' ? 'स्पष्ट तस्वीर लेने के निर्देश' : 'Capture Quality Guide'}</span>
        </div>
        <ul className="grid sm:grid-cols-2 gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-1.5">
              <span style={{ color: 'var(--accent-gold)' }}>•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {language === 'hi' ? 'फ़ोटो कोण चुनें:' : 'Photo angle label:'}
        </label>
        <select
          value={selectedAngle}
          onChange={(e) => setSelectedAngle(e.target.value)}
          className="input-field px-3 py-1.5 rounded-lg text-xs"
        >
          {angleOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {language === 'hi' ? opt.labelHi : opt.label}
            </option>
          ))}
        </select>
      </div>

      <div
        onClick={() => inputRef.current?.click()}
        className="rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer hover:border-amber-400/60"
        style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-surface-soft)' }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={acceptVideoNote ? 'image/jpeg,image/png,image/webp,video/mp4,video/webm' : 'image/jpeg,image/png,image/webp'}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <UploadCloud className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent-gold-bright)' }} />
        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          {busy
            ? language === 'hi'
              ? 'गुणवत्ता (धुंधलापन व रोशनी) की जाँच हो रही है…'
              : 'Running blur, brightness & contrast checks…'
            : language === 'hi'
            ? 'JPG, JPEG, PNG या WEBP फ़ोटो अपलोड करने के लिए क्लिक करें'
            : acceptVideoNote
            ? 'Click to upload JPG/PNG/WEBP images or short video clip (keyframe extracted locally)'
            : 'Click to upload JPG, JPEG, PNG, or WEBP photographs (up to 6)'}
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          {language === 'hi'
            ? 'अधिकतम 8 MB प्रति फ़ाइल · स्वचालित धुंधलापन व प्रकाश परीक्षण'
            : 'Max 8 MB per file · Automatic client-side resolution, exposure & Laplacian blur check'}
        </p>
      </div>

      <label className="flex items-start gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
        <input
          type="checkbox"
          checked={consentStore}
          onChange={(e) => onConsentChange(e.target.checked)}
          className="mt-0.5 accent-amber-500"
        />
        <span className="flex items-start gap-1.5">
          <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold)' }} />
          <span>
            {language === 'hi'
              ? 'मैं केवल इस पठन हेतु मूल तस्वीर सुरक्षित करने की सहमति देता/देती हूँ। बिना सहमति के छवियाँ सर्वर डिस्क पर सेव नहीं होंगी और मॉडल प्रशिक्षण में उपयोग नहीं होंगी।'
              : 'Consent to retain original photo on server storage for this session. When unchecked, images remain transient in memory only and are never used for model training.'}
          </span>
        </span>
      </label>

      {error && (
        <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(210, 92, 114, 0.14)', color: 'var(--accent-rose)' }}>
          {error}
        </div>
      )}

      {images.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {images.map((item) => {
            const q = item.quality;
            const warns = language === 'hi' ? q.warningsHi : q.warnings;
            const statusColor =
              q.status === 'good' ? 'var(--accent-emerald)' : q.status === 'fair' ? 'var(--accent-amber)' : 'var(--accent-rose)';
            return (
              <div
                key={item.localId}
                className="rounded-xl overflow-hidden flex flex-col"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="relative h-36 bg-black/30">
                  <img src={item.previewUrl} alt={item.angleLabel} className="w-full h-full object-cover" />
                  <span
                    className="absolute top-2 left-2 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(7,11,26,0.8)', color: '#f5f1e8' }}
                  >
                    {item.angleLabel}
                  </span>
                  <button
                    onClick={() => removeImage(item.localId)}
                    className="absolute top-2 right-2 p-1.5 rounded-full cursor-pointer"
                    style={{ background: 'rgba(7,11,26,0.8)', color: '#fda4af' }}
                    title="Delete image"
                    aria-label="Delete image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium truncate max-w-[140px]">{item.fileName}</span>
                    <span className="flex items-center gap-1 font-semibold" style={{ color: statusColor }}>
                      {q.status === 'good' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                      {q.score}/100
                    </span>
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {q.width}×{q.height} · Lum {q.brightness} · Sharp {q.sharpness}
                  </div>
                  {warns.length > 0 && (
                    <ul className="space-y-0.5 pt-1 text-[11px]" style={{ color: 'var(--accent-amber)' }}>
                      {warns.map((w) => (
                        <li key={w}>• {w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
