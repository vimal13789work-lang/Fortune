import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Language, PublicUser } from '../types';
import { api } from '../lib/api';

interface AuthModalProps {
  language: Language;
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ language, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res =
        mode === 'register'
          ? await api.register({ name, email, password, language })
          : await api.login({ email, password });
      onSuccess(res.user);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="surface-card rounded-2xl w-full max-w-md p-6 relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--accent-gold)' }}>
            Arsha Vidya Account
          </div>
          <h2 className="font-display text-2xl font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
            {mode === 'login'
              ? language === 'hi'
                ? 'साइन इन करें'
                : 'Sign In'
              : language === 'hi'
              ? 'नया खाता बनाएँ'
              : 'Create Account'}
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {language === 'hi'
              ? 'पठन इतिहास, स्वप्न डायरी और गोपनीयता सेटिंग्स SQLite में सुरक्षित रहती हैं।'
              : 'Saves reading history, searchable dream journal, and privacy settings securely in SQLite.'}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'पूरा नाम' : 'Full Name'}
              </label>
              <input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
                placeholder="Aarav Sharma"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
              {language === 'hi' ? 'ईमेल' : 'Email Address'}
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
              {language === 'hi' ? 'पासवर्ड (न्यूनतम 8 अक्षर)' : 'Password (min 8 chars)'}
            </label>
            <input
              required
              type="password"
              minLength={mode === 'register' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(210,92,114,0.14)', color: 'var(--accent-rose)' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-gold w-full py-2.5 rounded-xl text-sm cursor-pointer">
            {busy
              ? '…'
              : mode === 'login'
              ? language === 'hi'
                ? 'प्रवेश करें'
                : 'Sign In'
              : language === 'hi'
              ? 'खाता बनाएँ'
              : 'Register'}
          </button>
        </form>

        <div className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          {mode === 'login' ? (
            <button onClick={() => setMode('register')} className="hover:underline cursor-pointer" style={{ color: 'var(--accent-gold-bright)' }}>
              {language === 'hi' ? 'नया खाता बनाना है? पंजीकरण करें' : 'Need an account? Register'}
            </button>
          ) : (
            <button onClick={() => setMode('login')} className="hover:underline cursor-pointer" style={{ color: 'var(--accent-gold-bright)' }}>
              {language === 'hi' ? 'पहले से खाता है? लॉग इन करें' : 'Already have an account? Sign In'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
