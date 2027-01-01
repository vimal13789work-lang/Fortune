import React, { useEffect, useState } from 'react';
import type { EngineManifest, HealthStatus, Language, LibrarySummary, PublicUser, ThemeMode } from './types';
import { api } from './lib/api';
import { getAllOfflineLibraries } from './lib/libraryStore';
import { Navbar, type PageRoute } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './pages/Dashboard';
import { EngineWorkspace } from './pages/EngineWorkspace';
import { LibraryDashboard } from './pages/LibraryDashboard';
import { HistoryDashboard } from './pages/HistoryDashboard';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [route, setRoute] = useState<PageRoute>('dashboard');
  const [activeEngineId, setActiveEngineId] = useState<string>('palmistry');
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('arsha_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('arsha_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [user, setUser] = useState<PublicUser | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [engines, setEngines] = useState<EngineManifest[]>([]);
  const [libraries, setLibraries] = useState<LibrarySummary[]>([]);
  const [offlineIds, setOfflineIds] = useState<Set<string>>(new Set());
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [geminiStatus, setGeminiStatus] = useState<'linked' | 'not_available' | 'not_working'>('not_available');
  const [bootError, setBootError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('arsha_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    localStorage.setItem('arsha_lang', language);
  }, [language]);

  const loadBootData = () => {
    setBootError(null);
    Promise.all([api.engines(), api.libraries(), api.health(), api.me(), api.getGeminiKeyStatus()])
      .then(([engRes, libRes, healthRes, meRes, keyRes]) => {
        setEngines(engRes.engines);
        setLibraries(libRes.libraries);
        setHealth(healthRes);
        setGeminiStatus(keyRes.status);
        if (meRes.user) {
          setUser(meRes.user);
        }
      })
      .catch((err) => {
        setBootError(
          err?.message || 'Could not initialize platform data.'
        );
      });
  };

  useEffect(() => {
    loadBootData();

    getAllOfflineLibraries()
      .then((records) => setOfflineIds(new Set(records.map((r) => r.engineId))))
      .catch(() => {});
  }, []);

  const handleStartEngine = (engineId: string) => {
    setActiveEngineId(engineId);
    setRoute('engine');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
  };

  const activeEngine = engines.find((e) => e.id === activeEngineId) || engines[0];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        route={route}
        onNavigate={(next) => {
          setRoute(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
        theme={theme}
        onToggleTheme={() => setTheme((m) => (m === 'dark' ? 'light' : 'dark'))}
        user={user}
        onOpenAuth={() => setShowAuth(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {bootError && (
          <div
            role="alert"
            className="mb-6 rounded-xl p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ background: 'rgba(210,92,114,0.14)', border: '1px solid rgba(210,92,114,0.45)', color: 'var(--accent-rose)' }}
          >
            <span className="leading-relaxed">{bootError}</span>
            <button
              type="button"
              onClick={loadBootData}
              className="btn-outline-gold px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
            >
              {language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
            </button>
          </div>
        )}

        {route === 'dashboard' && (
          <Dashboard
            engines={engines}
            offlineIds={offlineIds}
            health={health}
            language={language}
            personalKeyStatus={user?.geminiKeyStatus || geminiStatus}
            onStartEngine={handleStartEngine}
            onOpenLibrary={() => setRoute('library')}
            onOpenArchitecture={() => setRoute('architecture')}
            onOpenSettings={() => setRoute('settings')}
          />
        )}

        {route === 'engine' && activeEngine && (
          <EngineWorkspace
            engine={activeEngine}
            language={language}
            user={user}
            onBack={() => setRoute('dashboard')}
            onRequireAuth={() => setShowAuth(true)}
          />
        )}

        {route === 'library' && (
          <LibraryDashboard
            libraries={libraries}
            language={language}
            onOfflineChanged={setOfflineIds}
          />
        )}

        {route === 'history' && (
          <HistoryDashboard
            language={language}
            user={user}
            onRequireAuth={() => setShowAuth(true)}
          />
        )}

        {route === 'architecture' && <ArchitecturePage engines={engines} language={language} />}

        {route === 'settings' && (
          <SettingsPage
            user={user}
            language={language}
            theme={theme}
            onLanguageChange={setLanguage}
            onThemeChange={setTheme}
            onUserUpdated={(updated) => {
              setUser(updated);
              api.getGeminiKeyStatus().then((k) => setGeminiStatus(k.status)).catch(() => {});
            }}
            onRequireAuth={() => setShowAuth(true)}
          />
        )}
      </main>

      <footer className="no-print mt-12 border-t py-6 px-4 text-center text-xs space-y-1.5" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
        <div className="font-display tracking-wider" style={{ color: 'var(--accent-gold)' }}>
          Arsha Vidya · AI Wisdom & Traditional Knowledge Platform
        </div>
        <p className="max-w-3xl mx-auto leading-relaxed">
          {language === 'hi'
            ? 'सभी पारंपरिक पठन सांस्कृतिक व आत्म-चिंतन उद्देश्य से हैं। ये चिकित्सीय निदान, कानूनी सलाह या निश्चित भविष्यवाणी का वैज्ञानिक प्रमाण नहीं हैं।'
            : 'All readings are presented for cultural study and personal reflection — never as medical diagnoses, legal/financial advice, or scientifically proven predictions.'}
        </p>
      </footer>

      {showAuth && (
        <AuthModal
          language={language}
          onClose={() => setShowAuth(false)}
          onSuccess={(loggedInUser) => setUser(loggedInUser)}
        />
      )}
    </div>
  );
}

export default App;
