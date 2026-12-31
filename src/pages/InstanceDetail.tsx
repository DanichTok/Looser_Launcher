import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import { useStore } from '../store';

export function InstanceDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const {
    t,
    instances,
    updateInstance,
    removeInstance,
    toggleMod,
    removeMod,
    startLaunch,
    activeAccount,
    toast,
    settings,
    openAccount,
  } = useStore();
  const inst = instances.find((i) => i.id === id);
  const [name, setName] = useState(inst?.name ?? '');

  if (!inst) {
    return (
      <div className="empty">
        <h3>{t('noInstance')}</h3>
        <Link to="/" className="btn ghost">
          {t('back')}
        </Link>
      </div>
    );
  }

  const play = () => {
    if (!activeAccount) {
      openAccount();
      return;
    }
    startLaunch(inst.id);
  };

  return (
    <div>
      <Link to="/" className="status">
        ← {t('back')}
      </Link>
      <div className="detail-head" style={{ marginTop: 12 }}>
        <div>
          <h1>{inst.name}</h1>
          <div className="hero-meta" style={{ marginTop: 10 }}>
            <span className="badge solid">{inst.loader}</span>
            <span className="badge">{inst.version}</span>
            {inst.loader !== 'vanilla' && <span className="badge">{inst.loaderVersion}</span>}
            <span className="badge">
              {t('playTime')} {inst.playTimeMin} {t('min')}
            </span>
          </div>
        </div>
        <button className="play" onClick={play} style={{ height: 48, padding: '0 28px' }}>
          <Play size={16} fill="currentColor" />
          {t('play')}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="row-2">
          <div className="field">
            <label>{t('instanceName')}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => name.trim() && updateInstance(inst.id, { name: name.trim() })}
            />
          </div>
          <div className="field">
            <label>
              {t('ram')} — {inst.ramMb ?? settings.ramMb} MB
            </label>
            <input
              className="slider"
              type="range"
              min={1024}
              max={16384}
              step={512}
              value={inst.ramMb ?? settings.ramMb}
              onChange={(e) => updateInstance(inst.id, { ramMb: Number(e.target.value) })}
            />
          </div>
        </div>
        <div>
          <button
            className="btn danger sm"
            onClick={() => {
              if (!confirm(t('confirmDelete'))) return;
              removeInstance(inst.id);
              toast(t('toastDeleted'));
              nav('/');
            }}
          >
            {t('delete')}
          </button>
        </div>
      </div>

      <div className="section-h">
        <h3>
          {t('mods')} · {inst.mods.length}
        </h3>
        <Link to="/mods" className="btn ghost sm">
          {t('navMods')}
        </Link>
      </div>
      {inst.mods.length === 0 && <div className="empty">{t('noMods')}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {inst.mods.map((m) => (
          <div key={m.id} className={'mod-row' + (m.enabled ? '' : ' off')}>
            {m.icon ? (
              <img src={m.icon} alt="" width={36} height={36} style={{ borderRadius: 8 }} />
            ) : (
              <div className="inst-mark">{m.name.slice(0, 1)}</div>
            )}
            <div className="grow">
              <h4 style={{ fontSize: 14 }}>{m.name}</h4>
              <p className="status">
                {m.source} · {m.fileName} · {m.version}
              </p>
            </div>
            <button className="btn ghost sm" onClick={() => toggleMod(inst.id, m.id)}>
              {m.enabled ? t('enabled') : t('disabled')}
            </button>
            <button className="btn danger sm" onClick={() => removeMod(inst.id, m.id)}>
              {t('removeMod')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
