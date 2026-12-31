import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './store';
import { Logo } from './components/Logo';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { LaunchOverlay } from './components/LaunchOverlay';
import { Home } from './pages/Home';
import { Mods } from './pages/Mods';
import { Packs } from './pages/Packs';
import { Settings } from './pages/Settings';
import { Accounts } from './pages/Accounts';
import { InstanceDetail } from './pages/InstanceDetail';

export function App() {
  const { hydrated, toasts, t, settings } = useStore();

  useEffect(() => {
    let theme = settings.theme;
    if (theme === 'system') {
      theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
  }, [settings.theme]);

  if (!hydrated) {
    return (
      <div className="splash">
        <div className="splash-bar" />
        <div className="splash-inner">
          <Logo size={88} />
          <h1>LOOSER</h1>
          <p>{t('splash')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="shell">
        <TitleBar />
        <div className="shell-body">
          <Sidebar />
          <main className="main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/mods" element={<Mods />} />
              <Route path="/packs" element={<Packs />} />
              <Route path="/accounts" element={<Accounts />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/instance/:id" element={<InstanceDetail />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        <LaunchOverlay />
      </div>
      <div className="toasts">
        {toasts.map((x) => (
          <div key={x.id} className={'toast' + (x.type === 'err' ? ' err' : '')}>
            {x.text}
          </div>
        ))}
      </div>
      <div className="grain" />
    </>
  );
}
