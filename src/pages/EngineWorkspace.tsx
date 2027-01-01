import React, { useEffect, useState } from 'react';
import { ArrowLeft, Mic, MicOff, Shuffle, Sparkles, RotateCw } from 'lucide-react';
import type {
  EngineManifest,
  Language,
  PublicUser,
  ReadingDepth,
  StructuredReport,
  TarotCard,
  UploadedImageItem,
} from '../types';
import { t } from '../i18n';
import { api } from '../lib/api';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { ImageUploader } from '../components/ImageUploader';
import { ReportViewer } from '../components/ReportViewer';
import { TarotCardVisual } from '../components/TarotCardVisual';
import { getEngineIcon } from '../components/EngineCard';

interface EngineWorkspaceProps {
  engine: EngineManifest;
  language: Language;
  user: PublicUser | null;
  onBack: () => void;
  onRequireAuth: () => void;
}

export const EngineWorkspace: React.FC<EngineWorkspaceProps> = ({
  engine,
  language,
  user,
  onBack,
  onRequireAuth,
}) => {
  const s = t(language);
  const [depth, setDepth] = useState<ReadingDepth>('detailed');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<StructuredReport | null>(null);

  // Shared image upload state (Palmistry, Face Reading, Body Language)
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const [consentStore, setConsentStore] = useState(Boolean(user?.storeImagesConsent));

  // Engine 01: Palmistry state
  const [dominantHand, setDominantHand] = useState<'right' | 'left'>('right');
  const [handShape, setHandShape] = useState('Balanced / Mixed');
  const [selectedLines, setSelectedLines] = useState<string[]>(['Heart Line', 'Head Line', 'Life Line', 'Fate Line']);
  const [selectedMounts, setSelectedMounts] = useState<string[]>(['Jupiter (Guru)', 'Venus (Shukra)']);

  // Engine 02: Face Reading state
  const [faceFeatures, setFaceFeatures] = useState<Record<string, string>>({
    forehead: 'Balanced',
    midFace: 'Proportional',
    jawline: 'Rounded / Soft',
    profile: 'Straight',
  });

  // Engine 03: Tarot state
  const [tarotDeck, setTarotDeck] = useState<TarotCard[]>([]);
  const [tarotSpreads, setTarotSpreads] = useState<Record<string, any>>({});
  const [spread, setSpread] = useState<'one-card' | 'three-card' | 'celtic-cross'>('three-card');
  const [tarotFocus, setTarotFocus] = useState('personal growth');
  const [allowReversals, setAllowReversals] = useState(true);
  const [shuffledDeck, setShuffledDeck] = useState<TarotCard[]>([]);
  const [pickedCards, setPickedCards] = useState<Array<{ card: TarotCard; reversed: boolean }>>([]);

  // Engine 04: Body Language state
  const [blSetting, setBlSetting] = useState('Workplace meeting / interview');
  const [blCues, setBlCues] = useState<string[]>(['Crossed arms', 'Brief gaze shift']);

  // Engine 05: Dream Science state
  const [dreamTitle, setDreamTitle] = useState('');
  const [dreamText, setDreamText] = useState('');
  const [dreamTone, setDreamTone] = useState('curious');
  const [dreamTime, setDreamTime] = useState('early morning');
  const [listening, setListening] = useState(false);

  // Engine 06: Numerology state
  const [numName, setNumName] = useState('');
  const [numDob, setNumDob] = useState('1995-08-15');
  const [numSystem, setNumSystem] = useState<'pythagorean' | 'chaldean'>('pythagorean');
  const [numYear, setNumYear] = useState(new Date().getFullYear());
  const [partnerName, setPartnerName] = useState('');
  const [partnerDob, setPartnerDob] = useState('');

  // Engine 07: Other Vidyas state
  const [subVidya, setSubVidya] = useState<'ramal' | 'vastu' | 'nadi' | 'prashna'>('ramal');
  const [ramalFigures, setRamalFigures] = useState<Array<{ pattern: string; name: string; nameHi: string; theme: string; themeHi: string }>>([]);
  const [ramalPattern, setRamalPattern] = useState('1122');
  const [vastuRoom, setVastuRoom] = useState('Kitchen');
  const [vastuDirection, setVastuDirection] = useState('SE (Agneya)');

  useEffect(() => {
    setReport(null);
    setError(null);
    setImages([]);
    if (engine.id === 'tarot' && tarotDeck.length === 0) {
      api.tarotMeta().then((res) => {
        setTarotDeck(res.deck);
        setTarotSpreads(res.spreads);
        setShuffledDeck([...res.deck].sort(() => Math.random() - 0.5));
      });
    }
    if (engine.id === 'other-vidyas' && ramalFigures.length === 0) {
      api.ramalMeta().then((res) => setRamalFigures(res.figures));
    }
  }, [engine.id]);

  const maxCards = spread === 'one-card' ? 1 : spread === 'three-card' ? 3 : 10;

  const shuffleTarot = () => {
    const base = tarotDeck.length ? tarotDeck : [];
    setShuffledDeck([...base].sort(() => Math.random() - 0.5));
    setPickedCards([]);
    setReport(null);
  };

  const toggleTarotCard = (card: TarotCard) => {
    if (pickedCards.some((p) => p.card.id === card.id)) {
      setPickedCards(pickedCards.filter((p) => p.card.id !== card.id));
      return;
    }
    if (pickedCards.length >= maxCards) return;
    const reversed = allowReversals ? Math.random() < 0.35 : false;
    setPickedCards([...pickedCards, { card, reversed }]);
  };

  const autoDrawTarot = () => {
    const pool = [...(shuffledDeck.length ? shuffledDeck : tarotDeck)].sort(() => Math.random() - 0.5);
    const chosen = pool.slice(0, maxCards).map((card) => ({
      card,
      reversed: allowReversals ? Math.random() < 0.35 : false,
    }));
    setPickedCards(chosen);
  };

  const castRamal = () => {
    const bits = Array.from({ length: 4 }, () => (Math.random() < 0.5 ? '1' : '2')).join('');
    setRamalPattern(bits);
  };

  const toggleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        language === 'hi'
          ? 'इस ब्राउज़र में वॉइस इनपुट (Web Speech API) समर्थित नहीं है।'
          : 'Voice input (Web Speech API) is not supported in this browser. Please type your dream.'
      );
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setDreamText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.start();
  };

  const toggleStringInList = (list: string[], setList: (next: string[]) => void, value: string) => {
    if (list.includes(value)) setList(list.filter((x) => x !== value));
    else setList([...list, value]);
  };

  const handleGenerate = async () => {
    setError(null);
    setBusy(true);
    try {
      let data: Record<string, any> = {};
      if (engine.id === 'palmistry') {
        data = {
          dominantHand,
          observations: { handShape, selectedLines, selectedMounts },
        };
      } else if (engine.id === 'face-reading') {
        data = { features: faceFeatures };
      } else if (engine.id === 'tarot') {
        const chosen =
          pickedCards.length > 0
            ? pickedCards
            : shuffledDeck.slice(0, maxCards).map((card) => ({ card, reversed: false }));
        data = {
          spread,
          focus: tarotFocus,
          cards: chosen.map((c) => ({ cardId: c.card.id, reversed: c.reversed })),
        };
      } else if (engine.id === 'body-language') {
        data = { setting: blSetting, observedCues: blCues };
      } else if (engine.id === 'dream-science') {
        if (!dreamText.trim()) {
          throw new Error(language === 'hi' ? 'कृपया अपना स्वप्न लिखें या बोलकर दर्ज करें।' : 'Please describe your dream first.');
        }
        data = {
          title: dreamTitle.trim() || dreamText.trim().slice(0, 56),
          narrative: dreamText.trim(),
          emotionalTone: dreamTone,
          dreamTime,
        };
      } else if (engine.id === 'numerology') {
        if (!numName.trim() || !numDob) {
          throw new Error(
            language === 'hi' ? 'कृपया नाम और जन्मतिथि दर्ज करें।' : 'Please enter both your full name and date of birth.'
          );
        }
        data = {
          name: numName.trim(),
          birthDate: numDob,
          system: numSystem,
          targetYear: Number(numYear),
          partnerName: partnerName.trim() || undefined,
          partnerBirthDate: partnerDob || undefined,
        };
      } else if (engine.id === 'other-vidyas') {
        data = {
          subVidya,
          pattern: ramalPattern,
          room: vastuRoom,
          direction: vastuDirection,
        };
      }

      const payloadImages = images.map((img) => ({
        mimeType: img.mimeType,
        dataBase64: img.dataBase64,
        angleLabel: img.angleLabel,
        qualityScore: img.quality.score,
        qualityWarnings: img.quality.warnings,
        fileName: img.fileName,
      }));

      const res = await api.runReading(engine.id, {
        language,
        depth,
        question: engine.id === 'dream-science' ? dreamText.trim() : question.trim(),
        data,
        images: payloadImages.length > 0 ? payloadImages : undefined,
      });

      setReport(res.report);
      setTimeout(() => {
        document.getElementById('generated-report-anchor')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } catch (err: any) {
      setError(err?.message || 'Reading failed.');
    } finally {
      setBusy(false);
    }
  };

  const spreadPositions = tarotSpreads[spread]?.positions || [];
  const activeRamal = ramalFigures.find((f) => f.pattern === ramalPattern);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="btn-outline-gold px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{s.backToDashboard}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              background: 'var(--accent-gold-soft)',
              color: 'var(--accent-gold-bright)',
              border: '1px solid var(--border-strong)',
            }}
          >
            {getEngineIcon(engine.id)}
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: 'var(--accent-gold)' }}>
              Engine {engine.number} · v{engine.version} · Isolated Knowledge Base
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {language === 'hi' ? engine.nameHi : engine.name}
            </h1>
            <p className="text-sm mt-1 max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
              {language === 'hi' ? engine.shortDescriptionHi : engine.shortDescription}
            </p>
          </div>
        </div>

        <DisclaimerBanner
          language={language}
          variant={engine.id === 'face-reading' || engine.id === 'body-language' ? 'warning' : 'info'}
          text={language === 'hi' ? engine.disclaimerHi : engine.disclaimer}
        />
      </div>

      {/* Specialized Engine Input Panel */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        {/* ENGINE 01: PALMISTRY */}
        {engine.id === 'palmistry' && (
          <div className="space-y-6">
            <ImageUploader
              engineId="palmistry"
              language={language}
              images={images}
              onChange={setImages}
              consentStore={consentStore}
              onConsentChange={setConsentStore}
              angleOptions={[
                { value: 'right-palm', label: 'Right Palm (Front)', labelHi: 'दायाँ हाथ (हथेली)' },
                { value: 'left-palm', label: 'Left Palm (Front)', labelHi: 'बायाँ हाथ (हथेली)' },
                { value: 'thumb-side', label: 'Thumb & Outer Edge', labelHi: 'अंगूठा व बाहरी किनारा' },
                { value: 'wrist-lines', label: 'Wrist (Manibandha)', labelHi: 'मणिबंध (कलाई)' },
                { value: 'fingers-back', label: 'Fingers / Proportions', labelHi: 'अंगुलियों का अनुपात' },
              ]}
              guideTips={[
                'Hold palm flat in soft natural daylight without harsh shadows',
                'Photograph both left and right hands for comparative study',
                'Include wrist creases and full finger tips inside frame',
                'Avoid motion blur — brace elbow before capturing',
              ]}
              guideTipsHi={[
                'हल्की प्राकृतिक रोशनी में हथेली को सपाट रखें ताकि छाया न पड़े',
                'तुलनात्मक अध्ययन के लिए बाएँ व दाएँ दोनों हाथों की फ़ोटो लें',
                'मणिबंध और अंगुलियों के सिरे फ़्रेम के भीतर रखें',
                'धुंधलापन रोकने के लिए हाथ स्थिर रखकर क्लिक करें',
              ]}
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'प्रमुख (सक्रिय) हाथ' : 'Dominant (Active) Hand'}
                </label>
                <select
                  value={dominantHand}
                  onChange={(e) => setDominantHand(e.target.value as 'right' | 'left')}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="right">{language === 'hi' ? 'दायाँ (Right)' : 'Right Hand'}</option>
                  <option value="left">{language === 'hi' ? 'बायाँ (Left)' : 'Left Hand'}</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'हाथ का आकार' : 'Observed Hand Shape'}
                </label>
                <select
                  value={handShape}
                  onChange={(e) => setHandShape(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option>Balanced / Mixed</option>
                  <option>Earth (Square palm, short fingers)</option>
                  <option>Air (Square palm, long fingers)</option>
                  <option>Fire (Long palm, short fingers)</option>
                  <option>Water (Long palm, long fingers)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'अध्ययन हेतु मुख्य रेखाएँ चुनें:' : 'Select Major Palm Lines to Include:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {['Heart Line', 'Head Line', 'Life Line', 'Fate Line', 'Sun Line', 'Mercury Line'].map((line) => {
                  const active = selectedLines.includes(line);
                  return (
                    <button
                      type="button"
                      key={line}
                      onClick={() => toggleStringInList(selectedLines, setSelectedLines, line)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                      style={{
                        background: active ? 'var(--accent-gold-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-gold-bright)' : 'var(--text-muted)',
                        border: active ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                      }}
                    >
                      {line}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'प्रमुख पर्वत (Mounts):' : 'Notable Palm Mounts:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Jupiter (Guru)',
                  'Saturn (Shani)',
                  'Sun (Surya)',
                  'Mercury (Budh)',
                  'Venus (Shukra)',
                  'Moon (Chandra)',
                  'Mars (Mangal)',
                ].map((mount) => {
                  const active = selectedMounts.includes(mount);
                  return (
                    <button
                      type="button"
                      key={mount}
                      onClick={() => toggleStringInList(selectedMounts, setSelectedMounts, mount)}
                      className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                      style={{
                        background: active ? 'var(--accent-gold-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-gold-bright)' : 'var(--text-muted)',
                        border: active ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                      }}
                    >
                      {mount}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ENGINE 02: FACE READING */}
        {engine.id === 'face-reading' && (
          <div className="space-y-6">
            <ImageUploader
              engineId="face-reading"
              language={language}
              images={images}
              onChange={setImages}
              consentStore={consentStore}
              onConsentChange={setConsentStore}
              angleOptions={[
                { value: 'front-neutral', label: 'Front-Facing (Neutral)', labelHi: 'सामने से (सामान्य मुद्रा)' },
                { value: 'left-profile', label: 'Left Side Profile', labelHi: 'बायाँ साइड प्रोफ़ाइल' },
                { value: 'right-profile', label: 'Right Side Profile', labelHi: 'दायाँ साइड प्रोफ़ाइल' },
              ]}
              guideTips={[
                'Use even, frontal lighting without harsh overhead shadows',
                'No biometric identification or facial recognition is performed',
                'Avoid heavy filters or extreme wide-angle selfie distortion',
                'Side profile helps compare visible traditional proportions',
              ]}
              guideTipsHi={[
                'चेहरे पर समान व प्राकृतिक रोशनी रखें',
                'यह मंच कोई चेहरे की पहचान (facial recognition) नहीं करता',
                'अधिक फ़िल्टर या वाइड-एंगल विकृति से बचें',
                'साइड प्रोफ़ाइल से पारंपरिक अनुपात तुलना स्पष्ट होती है',
              ]}
            />

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { key: 'forehead', label: language === 'hi' ? 'मस्तक (Forehead)' : 'Forehead Zone', opts: ['Balanced', 'Broad / High', 'Compact', 'Sloped'] },
                { key: 'midFace', label: language === 'hi' ? 'मध्य भाग (Mid-Face)' : 'Mid-Face Third', opts: ['Proportional', 'Longer', 'Shorter'] },
                { key: 'jawline', label: language === 'hi' ? 'ठोड़ी / जबड़ा' : 'Chin & Jawline', opts: ['Rounded / Soft', 'Square / Broad', 'Tapered / Narrow'] },
                { key: 'profile', label: language === 'hi' ? 'साइड प्रोफ़ाइल' : 'Side Profile', opts: ['Straight', 'Slightly Convex', 'Slightly Concave'] },
              ].map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {field.label}
                  </label>
                  <select
                    value={faceFeatures[field.key] || field.opts[0]}
                    onChange={(e) => setFaceFeatures({ ...faceFeatures, [field.key]: e.target.value })}
                    className="input-field w-full px-3 py-2.5 rounded-xl text-xs"
                  >
                    {field.opts.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENGINE 03: TAROT */}
        {engine.id === 'tarot' && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'स्प्रेड प्रकार' : 'Spread Type'}
                </label>
                <select
                  value={spread}
                  onChange={(e) => {
                    setSpread(e.target.value as any);
                    setPickedCards([]);
                  }}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="one-card">{language === 'hi' ? 'एक-कार्ड मार्गदर्शन (1)' : 'One-Card Guidance (1)'}</option>
                  <option value="three-card">{language === 'hi' ? 'तीन-कार्ड: भूत / वर्तमान / भविष्य (3)' : 'Three-Card: Past / Present / Future (3)'}</option>
                  <option value="celtic-cross">{language === 'hi' ? 'सेल्टिक क्रॉस (10)' : 'Celtic Cross (10)'}</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'पठन का विषय' : 'Reading Focus'}
                </label>
                <select
                  value={tarotFocus}
                  onChange={(e) => setTarotFocus(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="personal growth">{language === 'hi' ? 'व्यक्तिगत विकास' : 'Personal Growth'}</option>
                  <option value="love">{language === 'hi' ? 'प्रेम एवं संबंध' : 'Love & Relationships'}</option>
                  <option value="career">{language === 'hi' ? 'करियर एवं कार्य' : 'Career & Purpose'}</option>
                  <option value="finance">{language === 'hi' ? 'वित्त एवं संसाधन' : 'Finance & Stability'}</option>
                </select>
              </div>
              <div className="flex flex-col justify-end gap-2">
                <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={allowReversals}
                    onChange={(e) => setAllowReversals(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <span>{language === 'hi' ? 'उल्टे कार्ड शामिल करें (Waite 1910)' : 'Include Reversed Cards (Waite 1910)'}</span>
                </label>
                <div className="flex gap-2">
                  <button type="button" onClick={shuffleTarot} className="btn-outline-gold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer">
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Shuffle</span>
                  </button>
                  <button type="button" id="tarot-autodraw-btn" onClick={autoDrawTarot} className="btn-gold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? `${maxCards} कार्ड चुनें` : `Draw ${maxCards}`}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Selected cards spread display */}
            {pickedCards.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold-bright)' }}>
                  {language === 'hi' ? `चयनित कार्ड (${pickedCards.length}/${maxCards})` : `Your Drawn Spread (${pickedCards.length}/${maxCards})`}
                </div>
                <div className={`grid gap-3 ${maxCards === 1 ? 'grid-cols-1 max-w-[220px]' : maxCards === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'}`}>
                  {pickedCards.map((item, idx) => (
                    <TarotCardVisual
                      key={item.card.id}
                      card={item.card}
                      reversed={item.reversed}
                      revealed={true}
                      language={language}
                      positionLabel={
                        language === 'hi'
                          ? spreadPositions[idx]?.labelHi || `कार्ड ${idx + 1}`
                          : spreadPositions[idx]?.label || `Card ${idx + 1}`
                      }
                      onClick={() => toggleTarotCard(item.card)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Face-down interactive deck fan */}
            <div className="space-y-2">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {language === 'hi'
                  ? `नीचे 78-कार्ड के डेक से सीधे ${maxCards} कार्ड चुनें (या "Draw" दबाएँ):`
                  : `Click ${maxCards} face-down card(s) from the shuffled 78-card deck below:`}
              </div>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-3 rounded-xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                {shuffledDeck.slice(0, 28).map((card) => {
                  const chosen = pickedCards.some((p) => p.card.id === card.id);
                  return (
                    <button
                      type="button"
                      key={card.id}
                      onClick={() => toggleTarotCard(card)}
                      className="w-10 h-14 rounded-lg border flex items-center justify-center text-xs cursor-pointer transition-transform hover:-translate-y-1"
                      style={{
                        background: chosen
                          ? 'linear-gradient(135deg, #c9a031, #ecd078)'
                          : 'linear-gradient(160deg, #271a4a, #0b1024)',
                        borderColor: chosen ? '#fef08a' : 'rgba(212,175,55,0.3)',
                        color: chosen ? '#120e1e' : '#e8c86a',
                      }}
                      title="Pick card"
                    >
                      {chosen ? '✓' : '✦'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ENGINE 04: BODY LANGUAGE */}
        {engine.id === 'body-language' && (
          <div className="space-y-6">
            <ImageUploader
              engineId="body-language"
              language={language}
              images={images}
              onChange={setImages}
              consentStore={consentStore}
              onConsentChange={setConsentStore}
              acceptVideoNote={true}
              angleOptions={[
                { value: 'interaction-wide', label: 'Wide Posture / Interaction', labelHi: 'पूर्ण मुद्रा / संवाद दृश्य' },
                { value: 'upper-body', label: 'Upper Body & Gestures', labelHi: 'ऊपरी शरीर एवं इशारे' },
                { value: 'video-keyframe', label: 'Video Clip Keyframe', labelHi: 'वीडियो क्लिप फ़्रेम' },
              ]}
              guideTips={[
                'Upload photos or short MP4/WebM clips (keyframe extracted locally)',
                'Consider lighting, chair ergonomics, and room temperature',
                'Remember: static frames never capture tone or baseline',
                'Always review multiple alternative explanations',
              ]}
              guideTipsHi={[
                'तस्वीरें या छोटा MP4/WebM वीडियो अपलोड करें',
                'कमरे की ठंड, कुर्सी की सुविधा व थकान को ध्यान में रखें',
                'एकल फ़ोटो में आवाज़ का लहज़ा व सामान्य आदत नहीं दिखती',
                'हर संकेत के वैकल्पिक कारणों पर विचार करें',
              ]}
            />

            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'संवाद का संदर्भ' : 'Observation Context / Setting'}
              </label>
              <input
                value={blSetting}
                onChange={(e) => setBlSetting(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                placeholder="e.g., team meeting, casual family dinner, job interview"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'दिखाई देने वाले संकेत चुनें:' : 'Select Observable Cues:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Crossed arms',
                  'Brief gaze shift',
                  'Leaning forward',
                  'Leaning back',
                  'Hand gestures while speaking',
                  'Self-touch / adjusting sleeves',
                  'Open palms',
                  'Shoulders raised / tense',
                ].map((cue) => {
                  const active = blCues.includes(cue);
                  return (
                    <button
                      type="button"
                      key={cue}
                      onClick={() => toggleStringInList(blCues, setBlCues, cue)}
                      className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                      style={{
                        background: active ? 'var(--accent-gold-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-gold-bright)' : 'var(--text-muted)',
                        border: active ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                      }}
                    >
                      {cue}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ENGINE 05: DREAM SCIENCE */}
        {engine.id === 'dream-science' && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'स्वप्न का शीर्षक' : 'Dream Title'}
                </label>
                <input
                  value={dreamTitle}
                  onChange={(e) => setDreamTitle(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                  placeholder={language === 'hi' ? 'जैसे: शांत नदी और पर्वत' : 'e.g., Calm river & mountain'}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'भावनात्मक स्वर' : 'Emotional Tone'}
                </label>
                <select
                  value={dreamTone}
                  onChange={(e) => setDreamTone(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="peaceful">{language === 'hi' ? 'शांत / सुखद' : 'Peaceful'}</option>
                  <option value="curious">{language === 'hi' ? 'जिज्ञासापूर्ण' : 'Curious'}</option>
                  <option value="anxious">{language === 'hi' ? 'चिंतित' : 'Anxious'}</option>
                  <option value="confused">{language === 'hi' ? 'भ्रमित' : 'Confused'}</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'स्वप्न का समय' : 'Approximate Time'}
                </label>
                <select
                  value={dreamTime}
                  onChange={(e) => setDreamTime(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="early night">{language === 'hi' ? 'प्रथम प्रहर (रात शुरुआत)' : 'Early Night'}</option>
                  <option value="midnight">{language === 'hi' ? 'मध्य रात्रि' : 'Midnight'}</option>
                  <option value="early morning">{language === 'hi' ? 'भोर / सुबह (Brahma Muhurta)' : 'Early Morning'}</option>
                  <option value="daytime nap">{language === 'hi' ? 'दिन की झपकी' : 'Daytime Nap'}</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'अपना स्वप्न हिंदी या अंग्रेज़ी में लिखें:' : 'Describe your dream (Hindi or English):'}
                </label>
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className="btn-outline-gold px-3 py-1 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {listening ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{listening ? 'Listening…' : language === 'hi' ? 'वॉइस इनपुट' : 'Voice Input'}</span>
                </button>
              </div>
              <textarea
                id="dream-narrative-input"
                rows={4}
                value={dreamText}
                onChange={(e) => setDreamText(e.target.value)}
                className="input-field w-full p-3.5 rounded-xl text-sm leading-relaxed"
                placeholder={
                  language === 'hi'
                    ? 'उदाहरण: मैंने सपने में साफ़ पानी की नदी देखी और फिर एक पर्वत पर चढ़ा...'
                    : 'Example: I dreamed of crossing a clear river and climbing up a sunlit mountain peak...'
                }
              />
            </div>
          </div>
        )}

        {/* ENGINE 06: NUMEROLOGY */}
        {engine.id === 'numerology' && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5 lg:col-span-2">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'पूरा नाम (अंग्रेज़ी अक्षरों में)' : 'Full Name (Latin letters)'}
                </label>
                <input
                  id="num-name-input"
                  value={numName}
                  onChange={(e) => setNumName(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                  placeholder="Aarav Sharma"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'जन्मतिथि' : 'Date of Birth'}
                </label>
                <input
                  id="num-dob-input"
                  type="date"
                  value={numDob}
                  onChange={(e) => setNumDob(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'अंक पद्धति' : 'System'}
                </label>
                <select
                  value={numSystem}
                  onChange={(e) => setNumSystem(e.target.value as 'pythagorean' | 'chaldean')}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="pythagorean">Pythagorean (1–9, Masters)</option>
                  <option value="chaldean">Chaldean (1–8, Cheiro)</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'वार्षिक रिपोर्ट वर्ष' : 'Target Personal Year'}
                </label>
                <input
                  type="number"
                  min={1950}
                  max={2100}
                  value={numYear}
                  onChange={(e) => setNumYear(Number(e.target.value))}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'साथी का नाम (वैकल्पिक)' : 'Partner Name (Optional)'}
                </label>
                <input
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? 'साथी की जन्मतिथि (वैकल्पिक)' : 'Partner DOB (Optional)'}
                </label>
                <input
                  type="date"
                  value={partnerDob}
                  onChange={(e) => setPartnerDob(e.target.value)}
                  className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* ENGINE 07: OTHER VIDYAS */}
        {engine.id === 'other-vidyas' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'ramal', label: 'Ramal Shastra', labelHi: 'रमल शास्त्र' },
                { id: 'vastu', label: 'Vastu Shastra', labelHi: 'वास्तु शास्त्र' },
                { id: 'nadi', label: 'Nadi Heritage', labelHi: 'नाड़ी परंपरा' },
                { id: 'prashna', label: 'Prashna Shastra', labelHi: 'प्रश्न शास्त्र' },
              ].map((tItem) => (
                <button
                  type="button"
                  key={tItem.id}
                  onClick={() => setSubVidya(tItem.id as any)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{
                    background: subVidya === tItem.id ? 'var(--accent-gold-soft)' : 'var(--bg-surface)',
                    color: subVidya === tItem.id ? 'var(--accent-gold-bright)' : 'var(--text-secondary)',
                    border: subVidya === tItem.id ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                  }}
                >
                  {language === 'hi' ? tItem.labelHi : tItem.label}
                </button>
              ))}
            </div>

            {subVidya === 'ramal' && (
              <div className="rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                <div className="space-y-1">
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
                    {activeRamal ? (language === 'hi' ? activeRamal.nameHi : activeRamal.name) : ramalPattern}
                  </div>
                  <div className="font-mono text-xl tracking-[0.4em]" style={{ color: 'var(--text-primary)' }}>
                    {ramalPattern
                      .split('')
                      .map((d) => (d === '1' ? '•' : '••'))
                      .join('  /  ')}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {activeRamal ? (language === 'hi' ? activeRamal.themeHi : activeRamal.theme) : ''}
                  </div>
                </div>
                <button type="button" onClick={castRamal} className="btn-gold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'नई रमल आकृति बनाएँ' : 'Cast New Figure'}</span>
                </button>
              </div>
            )}

            {subVidya === 'vastu' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Room / Space</label>
                  <select value={vastuRoom} onChange={(e) => setVastuRoom(e.target.value)} className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm">
                    <option>Kitchen</option>
                    <option>Main Entrance</option>
                    <option>Bedroom</option>
                    <option>Study / Workspace</option>
                    <option>Prayer / Meditation Corner</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Direction / Zone</label>
                  <select value={vastuDirection} onChange={(e) => setVastuDirection(e.target.value)} className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm">
                    <option>NE (Ishanya)</option>
                    <option>SE (Agneya)</option>
                    <option>SW (Nairutya)</option>
                    <option>NW (Vayavya)</option>
                    <option>North</option>
                    <option>East</option>
                    <option>South</option>
                    <option>West</option>
                  </select>
                </div>
              </div>
            )}

            {subVidya === 'nadi' && (
              <p className="text-xs leading-relaxed p-4 rounded-xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                {language === 'hi'
                  ? 'नाड़ी ताड़पत्र पांडुलिपियाँ तमिलनाडु के भौतिक अभिलेखागारों (जैसे तंजावुर सरस्वती महल इतिहास एवं वैथीश्वरन कोइल के वंशानुगत संग्रहों) से जुड़ी हैं। यह मंच बिना प्रामाणिक स्रोत के काल्पनिक नाड़ी पठन उत्पन्न नहीं करता।'
                  : 'Authentic Nadi palm-leaf manuscripts belong to physical regional collections in Tamil Nadu (e.g., Thanjavur Saraswati Mahal history & hereditary Vaitheeswaran Koil families). This platform provides historical reference notes without fabricating personal leaf transcripts.'}
              </p>
            )}

            {subVidya === 'prashna' && (
              <p className="text-xs leading-relaxed p-4 rounded-xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                {language === 'hi'
                  ? 'प्रश्न मार्ग (1650 ई.) के संदर्भ में अपना एक स्पष्ट प्रश्न नीचे लिखें। विस्तृत ग्रह-गणना व प्रश्न-कुंडली v1.0 के बाहर हैं।'
                  : 'Frame one clear, sincere question below in the reflective spirit of Prashna Marga (1650 CE). Detailed planetary horary charts are excluded from v1.0.'}
              </p>
            )}
          </div>
        )}

        {/* Shared Question & Report Depth Controls */}
        <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          {engine.id !== 'dream-science' && (
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {s.questionLabel}
              </label>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                placeholder={
                  language === 'hi'
                    ? 'आप किस विषय पर चिंतन करना चाहते हैं?'
                    : 'What theme or question would you like to reflect upon?'
                }
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {s.depthLabel}
            </label>
            <select
              value={depth}
              onChange={(e) => setDepth(e.target.value as ReadingDepth)}
              className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="short">{s.shortReading}</option>
              <option value="detailed">{s.detailedReading}</option>
              <option value="advanced">{s.advancedReading}</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="text-xs px-4 py-2.5 rounded-xl" style={{ background: 'rgba(210,92,114,0.14)', color: 'var(--accent-rose)' }}>
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {user
              ? language === 'hi'
                ? 'यह रिपोर्ट आपके इतिहास में स्वतः सहेजी जाएगी।'
                : 'This reading will be saved to your SQLite account history.'
              : language === 'hi'
              ? 'गेस्ट मोड: इतिहास सहेजने हेतु साइन इन करें।'
              : 'Guest mode: sign in anytime to save reports and dream journal entries.'}
          </div>
          <button
            id="generate-report-btn"
            type="button"
            disabled={busy}
            onClick={handleGenerate}
            className="btn-gold px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{busy ? s.generating : s.generateReport}</span>
          </button>
        </div>
      </section>

      {/* Generated Report Display */}
      {report && (
        <div id="generated-report-anchor" className="space-y-5">
          {/* Quick computed metric strip for Numerology */}
          {engine.id === 'numerology' && report.computedMetrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { label: 'Life Path', value: report.computedMetrics.lifePath },
                { label: 'Destiny', value: report.computedMetrics.destiny },
                { label: 'Soul Urge', value: report.computedMetrics.soulUrge },
                { label: 'Personality', value: report.computedMetrics.personality },
                { label: 'Birthday', value: report.computedMetrics.birthdayNumber },
                { label: 'Maturity', value: report.computedMetrics.maturityNumber },
                { label: `Year ${report.computedMetrics.targetYear}`, value: report.computedMetrics.personalYear },
              ].map((m) => (
                <div key={m.label} className="surface-card rounded-xl p-3 text-center">
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {m.label}
                  </div>
                  <div className="font-display text-2xl font-bold mt-0.5" style={{ color: 'var(--accent-gold-bright)' }}>
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          <ReportViewer
            report={report}
            language={language}
            isAuthenticated={Boolean(user)}
            onRequireAuth={onRequireAuth}
          />
        </div>
      )}
    </div>
  );
};
