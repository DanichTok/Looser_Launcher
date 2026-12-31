import { useStore } from '../store';

export function Settings() {
  const { t, settings, patchSettings, toast } = useStore();
  const s = settings;

  return (
    <div>
      <h1 className="page-title">{t('settings')}</h1>
      <p className="page-sub">{t('aboutText')}</p>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--display)', fontSize: 16 }}>{t('general')}</h3>
        <div className="field">
          <label>{t('language')}</label>
          <select
            value={s.language}
            onChange={(e) => patchSettings({ language: e.target.value as 'ru' | 'en' })}
          >
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        </div>
        <div className="field">
          <label>
            {t('ram')} — {s.ramMb} MB
          </label>
          <input
            className="slider"
            type="range"
            min={1024}
            max={16384}
            step={512}
            value={s.ramMb}
            onChange={(e) => patchSettings({ ramMb: Number(e.target.value) })}
          />
          <span className="note">{t('ramHint')}</span>
        </div>
        <div className="toggle">
          <span>{t('closeOnLaunch')}</span>
          <button
            className={'switch' + (s.closeOnLaunch ? ' on' : '')}
            onClick={() => patchSettings({ closeOnLaunch: !s.closeOnLaunch })}
            type="button"
          >
            <i />
          </button>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--display)', fontSize: 16 }}>{t('game')}</h3>
        <div className="row-2">
          <div className="field">
            <label>{t('javaPath')}</label>
            <input
              value={s.javaPath}
              placeholder={t('javaPathHint')}
              onChange={(e) => patchSettings({ javaPath: e.target.value })}
            />
          </div>
          <div className="field">
            <label>{t('gameDir')}</label>
            <input
              value={s.gameDir}
              onChange={(e) => patchSettings({ gameDir: e.target.value })}
            />
          </div>
        </div>
        <div className="row-2">
          <div className="field">
            <label>{t('resolution')}</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="number"
                value={s.width}
                onChange={(e) => patchSettings({ width: Number(e.target.value) })}
              />
              <input
                type="number"
                value={s.height}
                onChange={(e) => patchSettings({ height: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="toggle" style={{ alignSelf: 'end', paddingBottom: 6 }}>
            <span>{t('fullscreen')}</span>
            <button
              className={'switch' + (s.fullscreen ? ' on' : '')}
              onClick={() => patchSettings({ fullscreen: !s.fullscreen })}
              type="button"
            >
              <i />
            </button>
          </div>
        </div>
        <div className="field">
          <label>{t('jvmArgs')}</label>
          <textarea
            value={s.jvmArgs}
            onChange={(e) => patchSettings({ jvmArgs: e.target.value })}
          />
        </div>
      </div>

      <div className="panel">
        <h3 style={{ fontFamily: 'var(--display)', fontSize: 16 }}>{t('curseforge')}</h3>
        <div className="field">
          <label>{t('cfKey')}</label>
          <input
            value={s.curseforgeKey}
            placeholder="cf-…"
            onChange={(e) => patchSettings({ curseforgeKey: e.target.value })}
          />
          <span className="note">{t('cfKeyHint')}</span>
        </div>
        <div>
          <button className="btn primary" onClick={() => toast(t('toastSaved'), 'ok')}>
            {t('save')}
          </button>
        </div>
        <p className="note">
          {t('versionLabel')} 0.1.0
        </p>
      </div>
    </div>
  );
}
