import React, { useState } from 'react';
import { Download, Shield, Trash2 } from 'lucide-react';
import type { Language, PublicUser, ThemeMode } from '../types';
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

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  onUserUpdated,
  onRequireAuth,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [storeConsent, setStoreConsent] = useState(Boolean(user?.storeImagesConsent));
  const [trainingConsent, setTrainingConsent] = useState(Boolean(user?.modelTrainingConsent));
  const [status, setStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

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
    setStatus(language === 'hi' ? 'सेटिंग्स सहेजी गईं।' : 'Profile and privacy settings saved.');
  };

  const handleDelete = async () => {
    await api.deleteAccount();
    onUserUpdated(null);
    setConfirmDelete(false);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--accent-gold)' }}>
          {language === 'hi' ? 'खाता एवं गोपनीयता' : 'Preferences & Privacy'}
        </div>
        <h1 className="font-display text-3xl font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
          {language === 'hi' ? 'प्रोफ़ाइल और सेटिंग्स' : 'Profile & Settings'}
        </h1>
      </div>

      {/* Display preferences available even before login */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          {language === 'hi' ? 'भाषा एवं थीम' : 'Language & Appearance'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {language === 'hi' ? 'इंटरफ़ेस भाषा' : 'Interface Language'}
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
              {language === 'hi' ? 'रंग थीम' : 'Color Theme'}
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
            {language === 'hi'
              ? 'गोपनीयता नियंत्रण, डेटा निर्यात और खाता प्रबंधन के लिए साइन इन करें।'
              : 'Sign in to configure server-side privacy controls, export your data, or manage account deletion.'}
          </p>
          <button onClick={onRequireAuth} className="btn-gold px-4 py-2 rounded-xl text-sm cursor-pointer">
            {language === 'hi' ? 'साइन इन करें' : 'Sign In'}
          </button>
        </div>
      ) : (
        <form onSubmit={saveProfile} className="surface-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: 'var(--accent-gold-bright)' }} />
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {language === 'hi' ? 'प्रोफ़ाइल और गोपनीयता नियंत्रण' : 'Account & Privacy Controls'}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'नाम' : 'Name'}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'ईमेल' : 'Email'}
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
                {language === 'hi'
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
                {language === 'hi'
                  ? 'मॉडल प्रशिक्षण सहमति (डिफ़ॉल्ट बंद — इस प्लेटफ़ॉर्म पर आपकी छवियों से कोई मॉडल प्रशिक्षित नहीं किया जाता)।'
                  : 'Opt-in consent for future model improvement (OFF by default — uploaded photos are never used for training).'}
              </span>
            </label>
          </div>

          {status && <div className="text-xs" style={{ color: 'var(--accent-emerald)' }}>{status}</div>}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="submit" className="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">
              {language === 'hi' ? 'परिवर्तन सहेजें' : 'Save Settings'}
            </button>
            <a
              href="/api/auth/export"
              className="btn-outline-gold px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{language === 'hi' ? 'मेरा डेटा निर्यात करें (JSON)' : 'Export My Data (JSON)'}</span>
            </a>
          </div>

          <div className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--accent-rose)' }}>
              {language === 'hi' ? 'खाता हटाएँ' : 'Delete Account'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {language === 'hi'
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
                <span>{language === 'hi' ? 'मेरा खाता हटाएँ' : 'Delete My Account'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: '#b91c1c', color: '#fff' }}
                >
                  {language === 'hi' ? 'हाँ, स्थायी रूप से हटाएँ' : 'Confirm Permanent Deletion'}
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
