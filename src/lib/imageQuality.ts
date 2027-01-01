import type { ImageQualityResult } from '../types';

/**
 * Genuine client-side Canvas image quality analyzer:
 * - Resolution check
 * - Luminance (underexposure / overexposure)
 * - RMS Contrast check
 * - Discrete Laplacian variance sharpness heuristic (blur detection)
 */
export async function analyzeImageQuality(file: File): Promise<{
  quality: ImageQualityResult;
  previewUrl: string;
  dataBase64: string;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    el.src = dataUrl;
  });

  const width = img.naturalWidth;
  const height = img.naturalHeight;

  // Downsample for fast pixel math while preserving edge characteristics
  const sampleW = Math.min(320, width);
  const sampleH = Math.max(1, Math.round((height / Math.max(1, width)) * sampleW));
  const canvas = document.createElement('canvas');
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return {
      quality: {
        width,
        height,
        brightness: 128,
        contrast: 45,
        sharpness: 100,
        score: 70,
        status: 'fair',
        warnings: ['Canvas inspection unavailable in this browser.'],
        warningsHi: ['इस ब्राउज़र में गुणवत्ता जाँच उपलब्ध नहीं है।'],
      },
      previewUrl: dataUrl,
      dataBase64: dataUrl.split(',')[1] || '',
    };
  }

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const pixels = ctx.getImageData(0, 0, sampleW, sampleH).data;
  const n = sampleW * sampleH;
  const gray = new Float32Array(n);

  let sum = 0;
  for (let i = 0; i < n; i++) {
    const r = pixels[i * 4];
    const g = pixels[i * 4 + 1];
    const b = pixels[i * 4 + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    sum += lum;
  }
  const brightness = sum / Math.max(1, n);

  let varianceSum = 0;
  for (let i = 0; i < n; i++) {
    const d = gray[i] - brightness;
    varianceSum += d * d;
  }
  const contrast = Math.sqrt(varianceSum / Math.max(1, n));

  // Laplacian kernel variance (classic focus/blur detector)
  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;
  for (let y = 1; y < sampleH - 1; y++) {
    for (let x = 1; x < sampleW - 1; x++) {
      const idx = y * sampleW + x;
      const lap =
        gray[idx - sampleW] +
        gray[idx + sampleW] +
        gray[idx - 1] +
        gray[idx + 1] -
        4 * gray[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount++;
    }
  }
  const lapMean = lapSum / Math.max(1, lapCount);
  const sharpness = Math.max(0, lapSqSum / Math.max(1, lapCount) - lapMean * lapMean);

  const warnings: string[] = [];
  const warningsHi: string[] = [];
  let score = 100;

  if (width < 480 || height < 480) {
    score -= 22;
    warnings.push(`Low resolution (${width}×${height}). Move closer or use a higher-resolution camera.`);
    warningsHi.push(`कम रेज़ोल्यूशन (${width}×${height})। कृपया पास से स्पष्ट तस्वीर लें।`);
  }
  if (brightness < 65) {
    score -= 28;
    warnings.push('Image is too dark. Retake under soft natural daylight or bright overhead light.');
    warningsHi.push('तस्वीर बहुत अंधेरी है। कृपया प्राकृतिक रोशनी में दोबारा फ़ोटो लें।');
  } else if (brightness > 218) {
    score -= 22;
    warnings.push('Image is overexposed / washed out. Avoid direct flash glare.');
    warningsHi.push('तस्वीर में अत्यधिक चमक है। फ़्लैश की सीधी रोशनी से बचें।');
  }
  if (contrast < 22) {
    score -= 16;
    warnings.push('Low contrast — fine lines or features may blend into the background.');
    warningsHi.push('कम कॉन्ट्रास्ट — बारीक रेखाएँ स्पष्ट नहीं दिखेंगी।');
  }
  if (sharpness < 75) {
    score -= 30;
    warnings.push('Possible motion blur or soft focus. Brace your elbow and tap to focus before capture.');
    warningsHi.push('धुंधलापन (blur) हो सकता है। हाथ स्थिर रखकर फ़ोकस करके दोबारा फ़ोटो लें।');
  }

  score = Math.max(5, Math.min(100, Math.round(score)));
  const status: 'good' | 'fair' | 'poor' = score >= 75 ? 'good' : score >= 50 ? 'fair' : 'poor';

  return {
    quality: {
      width,
      height,
      brightness: Math.round(brightness),
      contrast: Math.round(contrast),
      sharpness: Math.round(sharpness),
      score,
      status,
      warnings,
      warningsHi,
    },
    previewUrl: dataUrl,
    dataBase64: dataUrl.split(',')[1] || '',
  };
}
