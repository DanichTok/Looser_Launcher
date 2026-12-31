import { useMemo, useState } from 'react';
import { Modal } from './Modal';
import { useStore } from '../store';
import {
  LOADERS,
  MC_VERSIONS,
  defaultLoaderVersion,
  loadersForVersion,
} from '../data/versions';
import type { LoaderId } from '../types';

export function CreateInstance({
  onClose,
  preset,
}: {
  onClose: () => void;
  preset?: { name?: string; version?: string; loader?: LoaderId };
}) {
  const { t, lang, addInstance } = useStore();
  const [name, setName] = useState(preset?.name ?? '');
  const [version, setVersion] = useState(preset?.version ?? '1.21.4');
  const allowed = useMemo(() => loadersForVersion(version), [version]);
  const [loader, setLoader] = useState<LoaderId>(
    preset?.loader && allowed.includes(preset.loader) ? preset.loader : 'fabric',
  );
  const [loaderVersion, setLoaderVersion] = useState(
    defaultLoaderVersion(loader, version),
  );

  const setVer = (v: string) => {
    setVersion(v);
    const nextAllowed = loadersForVersion(v);
    const nextLoader = nextAllowed.includes(loader) ? loader : nextAllowed[0];
    setLoader(nextLoader);
    setLoaderVersion(defaultLoaderVersion(nextLoader, v));
  };

  const setLd = (id: LoaderId) => {
    setLoader(id);
    setLoaderVersion(defaultLoaderVersion(id, version));
  };

  const submit = () => {
    const n = name.trim() || `${loader} ${version}`;
    addInstance({ name: n, version, loader, loaderVersion });
    onClose();
  };

  return (
    <Modal title={t('createTitle')} onClose={onClose}>
      <div className="field" style={{ marginBottom: 12 }}>
        <label>{t('instanceName')}</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Looser SMP" />
      </div>
      <div className="field" style={{ marginBottom: 12 }}>
        <label>{t('pickVersion')}</label>
        <select value={version} onChange={(e) => setVer(e.target.value)}>
          {MC_VERSIONS.map((v) => (
            <option key={v.id} value={v.id}>
              {v.id}
            </option>
          ))}
        </select>
      </div>
      <div className="field" style={{ marginBottom: 12 }}>
        <label>{t('pickLoader')}</label>
        <div className="loader-pills">
          {LOADERS.filter((l) => allowed.includes(l.id)).map((l) => (
            <button
              key={l.id}
              className={'pill' + (loader === l.id ? ' on' : '')}
              onClick={() => setLd(l.id)}
              type="button"
            >
              {l.name}
            </button>
          ))}
        </div>
        <p className="note" style={{ marginTop: 8 }}>
          {lang === 'ru'
            ? LOADERS.find((l) => l.id === loader)?.blurbRu
            : LOADERS.find((l) => l.id === loader)?.blurbEn}
        </p>
      </div>
      {loader !== 'vanilla' && (
        <div className="field">
          <label>{t('loaderVersion')}</label>
          <input value={loaderVersion} onChange={(e) => setLoaderVersion(e.target.value)} />
        </div>
      )}
      <div className="modal-actions">
        <button className="btn ghost" onClick={onClose}>
          {t('cancel')}
        </button>
        <button className="btn primary" onClick={submit}>
          {t('create')}
        </button>
      </div>
    </Modal>
  );
}
