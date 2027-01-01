import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Shield,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { GeminiKeyInfo, Language, PublicUser, ThemeMode } from '../types';
import { api } from '../lib/api';

interface SettingsPageProps {
  user: PublicUser | null;
  language: Language;
  theme: ThemeMode;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (mode: ThemeMode) => void;
  onUserUpdated: (user: PublicUser | null) => void;
  onRequireAuth: () => void;
}

const GEMINI_KEY_PAGE_URL = 'https://aistudio.google.com/apikey';

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  onUserUpdated,
  onRequireAuth,
}) => {
  const isHi = language === 'hi';
  const [name, setName] = useState(user?.name || '');
  const [storeConsent, setStoreConsent] = useState(Boolean(user?.storeImagesConsent));
  const [trainingConsent, setTrainingConsent] = useState(Boolean(user?.modelTrainingConsent));
  const [status, setStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Personal Gemini API Key state
  const [keyInfo, setKeyInfo] = useState<GeminiKeyInfo | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keyBusy, setKeyBusy] = useState(false);
  const [keyFeedback, setKeyFeedback] = useState<string | null>(null);

  useEffect(() => {
    setName(user?.name || '');
    setStoreConsent(Boolean(user?.storeImagesConsent));
    setTrainingConsent(Boolean(user?.modelTrainingConsent));
    api
      .getGeminiKeyStatus()
      .then(setKeyInfo)
      .catch(() => setKeyInfo(null));
  }, [user?.id]);

  const isStandalone = api.getBackendMode() === 'standalone';
  const canManageKey = Boolean(user) || isStandalone;

  const handleSaveGeminiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageKey) {
      onRequireAuth();
      return;
    }
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setKeyFeedback(isHi ? 'कृपया पहले अपनी Gemini API की पेस्ट करें।' : 'Please paste your Gemini API key first.');
      return;
    }
    setKeyBusy(true);
    setKeyFeedback(null);
    try {
      const res = await api.saveGeminiKey(trimmed);
      setKeyInfo(res);
      setApiKeyInput('');
      setShowKey(false);
      if (res.user) onUserUpdated(res.user);
    } catch (err: any) {
      setKeyFeedback(err?.message || (isHi ? 'API की सहेजी नहीं जा सकी।' : 'Could not save API key.'));
    } finally {
      setKeyBusy(false);
    }
  };

  const handleTestGeminiKey = async () => {
    if (!canManageKey) {
      onRequireAuth();
      return;
    }
    setKeyBusy(true);
    setKeyFeedback(null);
    try {
      const res = await api.testGeminiKey();
      setKeyInfo(res);
      if (res.user) onUserUpdated(res.user);
    } catch (err: any) {
      setKeyFeedback(err?.message || (isHi ? 'जाँच विफल रही।' : 'Verification failed.'));
    } finally {
      setKeyBusy(false);
    }
  };

  const handleRemoveGeminiKey = async () => {
    if (!canManageKey) return;
    setKeyBusy(true);
    setKeyFeedback(null);
    try {
      const res = await api.removeGeminiKey();
      setKeyInfo(res);
      if (res.user) onUserUpdated(res.user);
    } catch (err: any) {
      setKeyFeedback(err?.message || 'Could not remove API key.');
    } finally {
      setKeyBusy(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setStatus(null);
    const res = await api.updateProfile({
      name,
      language,
      theme,
      storeImagesConsent: storeConsent,
      modelTrainingConsent: trainingConsent,
    });
    onUserUpdated(res.user);
    setStatus(isHi ? 'सेटिंग्स सहेजी गईं।' : 'Profile and privacy settings saved.');
  };

  const handleDelete = async () => {
    await api.deleteAccount();
    onUserUpdated(null);
    setConfirmDelete(false);
  };

  const effectiveStatus = keyInfo?.status || 'not_available';

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--accent-gold)' }}>
          {isHi ? 'खाता, API की एवं गोपनीयता' : 'Preferences, API Key & Privacy'}
        </div>
        <h1 className="font-display text-3xl font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
          {isHi ? 'प्रोफ़ाइल और सेटिंग्स' : 'Profile & Settings'}
        </h1>
      </div>

      {/* Personal Gemini API Key Section */}
      <section id="gemini-api-key-card" className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{
                background: 'var(--accent-gold-soft)',
                color: 'var(--accent-gold-bright)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                {isHi ? 'आपकी व्यक्तिगत Gemini API की (Personal Key)' : 'Gemini API Key (Personal)'}
              </h2>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isStandalone
                  ? isHi
                    ? 'हर उपयोगकर्ता अपनी स्वयं की Gemini API की यहाँ लिंक करके सभी 7 इंजनों में लाइव AI संश्लेषण चला सकता है। स्टैंडअलोन मोड में आपकी की केवल इसी ब्राउज़र में सहेजी जाती है और सीधे Google Gemini API को भेजी जाती है।'
                    : 'Each user can link their own personal Gemini API key to power live AI synthesis across all 7 engines. In Standalone Mode your key stays in this browser only and calls Google Gemini directly.'
                  : isHi
                  ? 'हर उपयोगकर्ता अपनी स्वयं की Gemini API की यहाँ लिंक करके सभी 7 इंजनों में लाइव AI संश्लेषण चला सकता है। आपकी की AES-256-GCM एन्क्रिप्शन के साथ सर्वर पर सुरक्षित रहती है।'
                  : 'Each user can link their own personal Gemini API key to power live AI synthesis across all 7 engines. Keys are encrypted at rest (AES-256-GCM) and never exposed back to the browser.'}
              </p>
            </div>
          </div>

          <a
            id="generate-gemini-key-link"
            href={keyInfo?.generateUrl || GEMINI_KEY_PAGE_URL}
            target="_blank"
            rel="noreferrer"
            className="btn-outline-gold px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <span>{isHi ? 'Gemini API की जनरेट करें' : 'Get Gemini API Key'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Live Status Banner (Green = linked, Red = not available / not working) */}
        {effectiveStatus === 'linked' && (
          <div
            id="gemini-key-status-banner"
            role="status"
            className="rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs leading-relaxed"
            style={{
              background: 'rgba(46, 168, 127, 0.14)',
              border: '1px solid rgba(46, 168, 127, 0.5)',
              color: 'var(--accent-emerald)',
            }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold text-sm">
                {isHi ? 'आपकी API की पहले से लिंक है (API Key Already Linked)' : 'Your API key is already linked'}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                {keyInfo?.source === 'user'
                  ? isHi
                    ? `व्यक्तिगत की सक्रिय: ${keyInfo.maskedKey || '••••'}`
                    : `Personal key active: ${keyInfo.maskedKey || '••••'}`
                  : isHi
                  ? `सर्वर डिफ़ॉल्ट की उपलब्ध: ${keyInfo?.maskedKey || '••••'} (आप अपनी व्यक्तिगत की भी जोड़ सकते हैं)`
                  : `Server default key available: ${keyInfo?.maskedKey || '••••'} (you may also override with your own personal key)`}
                {keyInfo?.checkedAt ? ` · Verified ${new Date(keyInfo.checkedAt).toLocaleString()}` : ''}
              </div>
            </div>
          </div>
        )}

        {effectiveStatus === 'not_available' && (
          <div
            id="gemini-key-status-banner"
            role="alert"
            className="rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs leading-relaxed"
            style={{
              background: 'rgba(210, 92, 114, 0.14)',
              border: '1px solid rgba(210, 92, 114, 0.5)',
              color: 'var(--accent-rose)',
            }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold text-sm">
                {isHi ? 'API की उपलब्ध नहीं है (API Key Not Available)' : 'API Key not available'}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                {isHi
                  ? 'अभी कोई Gemini API की लिंक नहीं है। लाइव AI उत्तर पाने के लिए नीचे दिए निर्देशों से अपनी की जनरेट कर पेस्ट करें।'
                  : 'No Gemini API key is currently linked. Engines run in transparent knowledge-base mode until you paste a working key below.'}
              </div>
            </div>
          </div>
        )}

        {effectiveStatus === 'not_working' && (
          <div
            id="gemini-key-status-banner"
            role="alert"
            className="rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs leading-relaxed"
            style={{
              background: 'rgba(210, 92, 114, 0.16)',
              border: '1px solid rgba(210, 92, 114, 0.6)',
              color: 'var(--accent-rose)',
            }}
          >
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold text-sm">
                {isHi ? 'API की काम नहीं कर रही है (API Key Not Working)' : 'API Key not working'}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                {keyInfo?.maskedKey ? `${keyInfo.maskedKey} — ` : ''}
                {keyInfo?.errorMessage ||
                  (isHi
                    ? 'डाली गई की सही से सत्यापित नहीं हो सकी। कृपया जाँच कर दोबारा पेस्ट करें।'
                    : 'The saved API key could not connect to Gemini. Please verify the key or generate a fresh one.')}
              </div>
            </div>
          </div>
        )}

        {/* Input & Action Form */}
        <form onSubmit={handleSaveGeminiKey} className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <label htmlFor="gemini-api-key-input" className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {isHi ? 'अपनी Gemini API की यहाँ पेस्ट करें:' : 'Paste your Gemini API Key:'}
            </label>
            <a
              href={keyInfo?.generateUrl || GEMINI_KEY_PAGE_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] hover:underline inline-flex items-center gap-1"
              style={{ color: 'var(--accent-gold-bright)' }}
            >
              <span>aistudio.google.com/apikey</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="relative">
            <input
              id="gemini-api-key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={
                keyInfo?.hasPersonalKey
                  ? isHi
                    ? 'नई की बदलने के लिए यहाँ पेस्ट करें (AIza...)'
                    : 'Paste a new key to replace the saved one (AIza...)'
                  : 'AIzaSy...'
              }
              autoComplete="off"
              spellCheck={false}
              className="input-field w-full pl-3.5 pr-11 py-2.5 rounded-xl text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-2.5 top-2.5 p-1 rounded cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {keyFeedback && (
            <div className="text-xs" style={{ color: 'var(--accent-rose)' }}>
              {keyFeedback}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {canManageKey ? (
              <>
                <button
                  id="save-gemini-key-btn"
                  type="submit"
                  disabled={keyBusy}
                  className="btn-gold px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  {keyBusy
                    ? isHi
                      ? 'जाँच व सहेज रहे हैं…'
                      : 'Saving & Verifying…'
                    : isHi
                    ? 'सेव व जाँच करें'
                    : 'Save & Verify Key'}
                </button>
                <button
                  id="test-gemini-key-btn"
                  type="button"
                  disabled={keyBusy}
                  onClick={handleTestGeminiKey}
                  className="btn-outline-gold px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${keyBusy ? 'animate-spin' : ''}`} />
                  <span>{isHi ? 'कनेक्शन जाँचें' : 'Test Connection'}</span>
                </button>
                {keyInfo?.hasPersonalKey && (
                  <button
                    id="remove-gemini-key-btn"
                    type="button"
                    disabled={keyBusy}
                    onClick={handleRemoveGeminiKey}
                    className="px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ background: 'rgba(210,92,114,0.12)', color: 'var(--accent-rose)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isHi ? 'की हटाएँ' : 'Remove Key'}</span>
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={onRequireAuth}
                className="btn-gold px-4 py-2 rounded-xl text-xs cursor-pointer"
              >
                {isHi ? 'व्यक्तिगत API की सहेजने हेतु लॉग इन करें' : 'Sign In to Save Your Personal API Key'}
              </button>
            )}
          </div>
          {isStandalone && (
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? 'स्टैंडअलोन ब्राउज़र मोड सक्रिय है: आपकी की केवल इसी ब्राउज़र के स्थानीय स्टोरेज (localStorage) में सहेजी जाती है और सीधे Google Gemini API से जुड़ती है।'
                : 'Standalone Browser Mode active: no backend server required. Your key is stored locally in this browser only and sent directly to Google Gemini API.'}
            </p>
          )}
        </form>

        {/* Step-by-Step Instructions */}
        <div
          className="rounded-xl p-4 space-y-2 text-xs leading-relaxed"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <div className="font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
            {isHi ? 'API की जनरेट करने के निर्देश:' : 'How to Generate & Link Your Gemini API Key:'}
          </div>
          {isHi ? (
            <ol className="list-decimal list-inside space-y-1">
              <li>
                ऊपर दिए गए{' '}
                <a href={GEMINI_KEY_PAGE_URL} target="_blank" rel="noreferrer" className="underline" style={{ color: 'var(--accent-gold-bright)' }}>
                  Gemini API की पेज (aistudio.google.com/apikey)
                </a>{' '}
                पर जाएँ और अपने Google खाते से साइन इन करें।
              </li>
              <li>
                वहाँ <strong>"Create API key" (Generate API Key)</strong> बटन पर क्लिक करें।
              </li>
              <li>बनने के बाद <strong>Copy</strong> आइकन दबाकर API की कॉपी करें।</li>
              <li>वापस यहाँ आकर ऊपर वाले बॉक्स में API की पेस्ट करें और <strong>"सेव व जाँच करें"</strong> बटन दबाएँ।</li>
              <li>
                नई बनी की को सक्रिय होने में लगभग 1 मिनट लग सकता है; यदि तुरंत त्रुटि दिखे तो 1 मिनट बाद <strong>"कनेक्शन जाँचें"</strong> पर क्लिक करें।
              </li>
            </ol>
          ) : (
            <ol className="list-decimal list-inside space-y-1">
              <li>
                Open the{' '}
                <a href={GEMINI_KEY_PAGE_URL} target="_blank" rel="noreferrer" className="underline" style={{ color: 'var(--accent-gold-bright)' }}>
                  Google AI Studio API Keys page (aistudio.google.com/apikey)
                </a>{' '}
                and sign in with your Google account.
              </li>
              <li>
                Click the <strong>"Create API key"</strong> button (accept Terms if prompted on first visit).
              </li>
              <li>Copy the generated API key using the copy button.</li>
              <li>Paste the key into the box above and click <strong>"Save &amp; Verify Key"</strong>.</li>
              <li>
                Note: Newly created keys can take up to 1 minute to activate — if it briefly shows <em>API Key not working</em>, click <strong>"Test Connection"</strong> after a minute.
              </li>
            </ol>
          )}
        </div>
      </section>

      {/* Display preferences available even before login */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          {isHi ? 'भाषा एवं थीम' : 'Language & Appearance'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {isHi ? 'इंटरफ़ेस भाषा' : 'Interface Language'}
            </label>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {isHi ? 'रंग थीम' : 'Color Theme'}
            </label>
            <select
              value={theme}
              onChange={(e) => onThemeChange(e.target.value as ThemeMode)}
              className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="dark">Dark Celestial Navy & Plum</option>
              <option value="light">Light Warm Parchment</option>
            </select>
          </div>
        </div>
      </div>

      {!user ? (
        <div className="surface-card rounded-2xl p-6 space-y-3">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {isHi
              ? 'गोपनीयता नियंत्रण, डेटा निर्यात और खाता प्रबंधन के लिए साइन इन करें।'
              : 'Sign in to configure server-side privacy controls, export your data, or manage account deletion.'}
          </p>
          <button onClick={onRequireAuth} className="btn-gold px-4 py-2 rounded-xl text-sm cursor-pointer">
            {isHi ? 'साइन इन करें' : 'Sign In'}
          </button>
        </div>
      ) : (
        <form onSubmit={saveProfile} className="surface-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: 'var(--accent-gold-bright)' }} />
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isHi ? 'प्रोफ़ाइल और गोपनीयता नियंत्रण' : 'Account & Privacy Controls'}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? 'नाम' : 'Name'}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? 'ईमेल' : 'Email'}
              </label>
              <input
                disabled
                value={user.email}
                className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm opacity-70"
              />
            </div>
          </div>

          <div className="space-y-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={storeConsent}
                onChange={(e) => setStoreConsent(e.target.checked)}
                className="mt-0.5 accent-amber-500"
              />
              <span>
                {isHi
                  ? 'मेरी स्पष्ट सहमति के साथ ही अपलोड की गई फ़ोटो सर्वर पर सहेजें।'
                  : 'Default consent to retain uploaded photos securely on the server (unchecked keeps images transient only).'}
              </span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={trainingConsent}
                onChange={(e) => setTrainingConsent(e.target.checked)}
                className="mt-0.5 accent-amber-500"
              />
              <span>
                {isHi
                  ? 'मॉडल प्रशिक्षण सहमति (डिफ़ॉल्ट बंद — इस प्लेटफ़ॉर्म पर आपकी छवियों से कोई मॉडल प्रशिक्षित नहीं किया जाता)।'
                  : 'Opt-in consent for future model improvement (OFF by default — uploaded photos are never used for training).'}
              </span>
            </label>
          </div>

          {status && <div className="text-xs" style={{ color: 'var(--accent-emerald)' }}>{status}</div>}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="submit" className="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">
              {isHi ? 'परिवर्तन सहेजें' : 'Save Settings'}
            </button>
            <button
              type="button"
              onClick={async () => {
                if (isStandalone) {
                  const data = {
                    exportedAt: new Date().toISOString(),
                    mode: 'standalone_browser',
                    user,
                    readings: api.readings ? (await api.readings()).readings : [],
                    dreams: (await api.dreams()).dreams,
                  };
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'arsha-vidya-my-data.json';
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                } else {
                  window.location.href = '/api/auth/export';
                }
              }}
              className="btn-outline-gold px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isHi ? 'मेरा डेटा निर्यात करें (JSON)' : 'Export My Data (JSON)'}</span>
            </button>
          </div>

          <div className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--accent-rose)' }}>
              {isHi ? 'खाता हटाएँ' : 'Delete Account'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? 'यह आपका खाता, सभी सहेजी गई रिपोर्ट, स्वप्न डायरी और अपलोड फ़ाइलें स्थायी रूप से हटा देगा।'
                : 'Permanently removes your user profile, sessions, reading history, dream journal, and any stored image files.'}
            </p>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ background: 'rgba(210,92,114,0.14)', color: 'var(--accent-rose)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isHi ? 'मेरा खाता हटाएँ' : 'Delete My Account'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: '#b91c1c', color: '#fff' }}
                >
                  {isHi ? 'हाँ, स्थायी रूप से हटाएँ' : 'Confirm Permanent Deletion'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="btn-outline-gold px-3 py-2 rounded-xl text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
