import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Plus } from 'lucide-react';
import { useStore } from '../store';
import { CreateInstance } from '../components/CreateInstance';

export function Home() {
  const {
    t,
    instances,
    activeInstance,
    setActiveInstance,
    startLaunch,
    activeAccount,
    settings,
    toast,
    openAccount,
  } = useStore();
  const [creating, setCreating] = useState(false);
  const inst = activeInstance ?? instances[0] ?? null;
  const ram = inst?.ramMb ?? settings.ramMb;

  const play = () => {
    if (!activeAccount) {
      openAccount();
      return;
    }
    if (!inst) {
      toast(t('toastNeedInstance'), 'err');
      return;
    }
    startLaunch(inst.id);
  };

  return (
    <div>
      {inst ? (
        <section className="hero">
          <div className="hero-top">
            <div>
              <div className="kicker">
                {activeAccount ? t('welcome') : t('welcomeGuest')}
              </div>
              <h2>{inst.name}</h2>
              <div className="hero-meta">
                <span className="badge solid">{inst.loader}</span>
                <span className="badge">{inst.version}</span>
                {inst.loader !== 'vanilla' && (
                  <span className="badge">
                    {t('loader')} {inst.loaderVersion}
                  </span>
                )}
                <span className="badge">
                  {t('mods')} {inst.mods.filter((m) => m.enabled).length}
                </span>
                <span className="badge">
                  {t('ram')} {ram} MB
                </span>
              </div>
            </div>
          </div>
          <div className="hero-actions">
            <button className="play" onClick={play}>
              <Play size={18} fill="currentColor" />
              {t('play')}
            </button>
            <Link to={`/instance/${inst.id}`} className="btn ghost">
              {t('openMods')}
            </Link>
          </div>
        </section>
      ) : (
        <div className="empty">
          <h3>{t('noInstance')}</h3>
          <p>{t('noInstanceHint')}</p>
          <button className="btn primary" onClick={() => setCreating(true)}>
            <Plus size={16} /> {t('newInstance')}
          </button>
        </div>
      )}

      <div className="section-h">
        <h3>{t('instances')}</h3>
        <button className="btn ghost sm" onClick={() => setCreating(true)}>
          <Plus size={14} /> {t('newInstance')}
        </button>
      </div>
      <div className="grid-cards">
        {instances.map((i) => (
          <Link
            key={i.id}
            to={`/instance/${i.id}`}
            className={'inst-card' + (inst?.id === i.id ? ' active' : '')}
            onClick={() => setActiveInstance(i.id)}
          >
            <div className="ic-top">
              <div
                className="inst-mark"
                style={
                  i.iconHue != null
                    ? { background: `hsl(${i.iconHue} 40% 18%)` }
                    : undefined
                }
              >
                {i.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="badge">{i.loader}</span>
            </div>
            <h4>{i.name}</h4>
            <p>
              {i.version}
              {i.lastPlayed
                ? ` · ${t('lastPlayed')} ${new Date(i.lastPlayed).toLocaleDateString()}`
                : ` · ${t('never')}`}
            </p>
          </Link>
        ))}
        <button className="inst-card add-card" onClick={() => setCreating(true)}>
          <Plus size={22} />
          {t('newInstance')}
        </button>
      </div>

      {creating && <CreateInstance onClose={() => setCreating(false)} />}
    </div>
  );
}
