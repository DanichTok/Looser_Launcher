import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boxes, Cuboid, FolderUp, Search, Upload } from 'lucide-react';
import { Modal } from './Modal';
import { useStore } from '../store';
import {
  LOADERS,
  MC_VERSIONS,
  defaultLoaderVersion,
  loadersForVersion,
} from '../data/versions';
import type { LoaderId } from '../types';

type Step = 'pick' | 'custom';
type LoaderCh = 'stable' | 'latest' | 'other';

function Cube({ hue }: { hue: number }) {
  return (
    <div
      className="inst-cube"
      style={{ background: `linear-gradient(145deg, hsl(${hue} 40% 28%), hsl(${hue} 50% 12%))` }}
    >
      <Cuboid size={36} />
    </div>
  );
}

export function CreateInstance({
  onClose,
  preset,
}: {
  onClose: () => void;
  preset?: { name?: string; version?: string; loader?: LoaderId };
}) {
  const { t, addInstance, toast } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState<Step>(preset ? 'custom' : 'pick');
  const [q, setQ] = useState('');
  const [name, setName] = useState(preset?.name ?? '');
  const [version, setVersion] = useState(preset?.version ?? MC_VERSIONS[0].id);
  const allowed = useMemo(() => loadersForVersion(version), [version]);
  const [loader, setLoader] = useState<LoaderId>(
    preset?.loader && allowed.includes(preset.loader) ? preset.loader : 'fabric',
  );
  const [ch, setCh] = useState<LoaderCh>('stable');
  const [loaderVersion, setLoaderVersion] = useState(defaultLoaderVersion(loader, version));
  const [hue, setHue] = useState(() => Math.floor(Math.random() * 360));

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
    if (!name.trim() || name === `${loader} ${version}`) {
      setName(`${id} ${version}`);
    }
  };

  const submit = () => {
    const n = name.trim() || `${loader} ${version}`;
    const lv =
      ch === 'latest' ? 'latest' : ch === 'stable' ? defaultLoaderVersion(loader, version) : loaderVersion;
    addInstance({ name: n, version, loader, loaderVersion: loader === 'vanilla' ? '' : lv, iconHue: hue });
    onClose();
  };

  const searchGo = () => {
    onClose();
    nav('/packs');
  };

  if (step === 'pick') {
    return (
      <Modal title={t('createTitle')} onClose={onClose} wide>
        <p className="note" style={{ marginBottom: 10 }}>
          {t('createKnow')}
        </p>
        <div className="search-wrap" style={{ marginBottom: 16 }}>
          <Search />
          <input
            className="search"
            placeholder={t('createSearch')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchGo()}
          />
        </div>
        <p className="acc-label" style={{ marginTop: 0 }}>
          {t('createOr')}
        </p>
        <div className="create-list">
          <button type="button" className="create-row" onClick={() => setStep('custom')}>
            <Cuboid size={20} />
            <div>
              <strong>{t('createCustom')}</strong>
              <p>{t('createCustomHint')}</p>
            </div>
          </button>
          <button type="button" className="create-row" onClick={searchGo}>
            <Boxes size={20} />
            <div>
              <strong>{t('createFromMod')}</strong>
              <p>{t('createFromModHint')}</p>
            </div>
          </button>
          <label className="create-row">
            <Upload size={20} />
            <div>
              <strong>{t('createUpload')}</strong>
              <p>{t('createUploadHint')}</p>
            </div>
            <input
              type="file"
              accept=".mrpack,.zip"
              hidden
              onChange={() => {
                toast(t('toastLocal'), 'ok');
                setStep('custom');
              }}
            />
          </label>
          <label className="create-row">
            <FolderUp size={20} />
            <div>
              <strong>{t('createImport')}</strong>
              <p>{t('createImportHint')}</p>
            </div>
            <input
              type="file"
              accept=".zip,.json"
              hidden
              onChange={() => {
                toast(t('toastLocal'), 'ok');
                setStep('custom');
              }}
            />
          </label>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={t('createTitle')} onClose={onClose} wide>
      <div className="custom-head">
        <Cube hue={hue} />
        <div className="custom-icon-btns">
          <label className="btn ghost sm">
            {t('iconUpload')}
            <input type="file" accept="image/*" hidden />
          </label>
          <button type="button" className="btn ghost sm" onClick={() => setHue(Math.floor(Math.random() * 360))}>
            {t('iconRandom')}
          </button>
        </div>
      </div>
      <div className="field" style={{ marginBottom: 12 }}>
        <label>{t('instanceName')}</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={`${loader} ${version}`} />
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
      {loader !== 'vanilla' && (
        <div className="field">
          <label>{t('loaderVersion')}</label>
          <div className="loader-pills" style={{ marginBottom: 8 }}>
            {(['stable', 'latest', 'other'] as LoaderCh[]).map((c) => (
              <button key={c} type="button" className={'pill' + (ch === c ? ' on' : '')} onClick={() => setCh(c)}>
                {c === 'stable' ? t('lvStable') : c === 'latest' ? t('lvLatest') : t('lvOther')}
              </button>
            ))}
          </div>
          {ch === 'other' && (
            <input value={loaderVersion} onChange={(e) => setLoaderVersion(e.target.value)} />
          )}
        </div>
      )}
      <div className="modal-actions">
        <button className="btn ghost" onClick={() => (preset ? onClose() : setStep('pick'))}>
          ← {t('back')}
        </button>
        <button className="btn primary" onClick={submit}>
          + {t('create')}
        </button>
      </div>
    </Modal>
  );
}
