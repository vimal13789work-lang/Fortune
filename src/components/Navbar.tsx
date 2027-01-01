import React from 'react';
import {
  BookOpen,
  Compass,
  History,
  Layers,
  LogOut,
  Moon,
  Settings,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import type { Language, PublicUser, ThemeMode } from '../types';
import { t } from '../i18n';

export type PageRoute = 'dashboard' | 'engine' | 'library' | 'history' | 'architecture' | 'settings';

interface NavbarProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  language: Language;
  onToggleLanguage: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  user: PublicUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  route,
  onNavigate,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const s = t(language);

  const navItems: Array<{ id: PageRoute; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: s.navDashboard, icon: <Compass className="w-4 h-4" /> },
    { id: 'library', label: s.navLibrary, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'history', label: s.navHistory, icon: <History className="w-4 h-4" /> },
    { id: 'architecture', label: s.navArchitecture, icon: <Layers className="w-4 h-4" /> },
    { id: 'settings', label: s.navSettings, icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="no-print sticky top-0 z-40 glass-panel border-t-0 border-x-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          id="nav-brand-btn"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 shrink-0 text-left group cursor-pointer"
        >
          <img src="/favicon.svg" alt="Arsha Vidya emblem" className="w-8 h-8 rounded-lg" />
          <div className="leading-tight">
            <div className="font-display font-semibold text-base tracking-wide" style={{ color: 'var(--accent-gold-bright)' }}>
              {s.brand}
            </div>
            <div className="text-[10px] uppercase tracking-[0.14em] hidden sm:block" style={{ color: 'var(--text-muted)' }}>
              {s.tagline}
            </div>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = route === item.id || (route === 'engine' && item.id === 'dashboard');
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer"
                style={{
                  background: active ? 'var(--accent-gold-soft)' : 'transparent',
                  color: active ? 'var(--accent-gold-bright)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--border-strong)' : '1px solid transparent',
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            id="toggle-language-btn"
            onClick={onToggleLanguage}
            className="btn-outline-gold px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            title="Switch Language (English / Hindi)"
          >
            {language === 'en' ? 'हिन्दी' : 'EN'}
          </button>

          <button
            id="toggle-theme-btn"
            onClick={onToggleTheme}
            className="btn-outline-gold p-1.5 rounded-lg cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                id="nav-user-btn"
                onClick={() => onNavigate('settings')}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                style={{ background: 'var(--accent-gold-soft)', color: 'var(--text-primary)' }}
              >
                <UserIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </button>
              <button
                id="logout-btn"
                onClick={onLogout}
                className="btn-outline-gold p-1.5 rounded-lg cursor-pointer"
                title={s.signOut}
                aria-label={s.signOut}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              id="open-auth-btn"
              onClick={onOpenAuth}
              className="btn-gold px-3.5 py-1.5 rounded-lg text-xs sm:text-sm cursor-pointer"
            >
              {s.signIn}
            </button>
          )}
        </div>
      </div>

      {/* Mobile bottom quick navigation strip */}
      <div
        className="md:hidden flex items-center justify-around px-2 py-1.5 border-t"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {navItems.map((item) => {
          const active = route === item.id || (route === 'engine' && item.id === 'dashboard');
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-md text-[10px] cursor-pointer"
              style={{ color: active ? 'var(--accent-gold-bright)' : 'var(--text-muted)' }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
