import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../store';
import { searchModrinth, formatDownloads, type MrHit } from '../api/modrinth';
import { CreateInstance } from '../components/CreateInstance';
import type { LoaderId } from '../types';

const PACK_LOADERS: LoaderId[] = ['fabric', 'forge', 'neoforge', 'quilt'];

export function Packs() {
  const { t, toast } = useStore();
  const [q, setQ] = useState('');
  const [loader, setLoader] = useState<LoaderId | 'any'>('any');
  const [hits, setHits] = useState<MrHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [preset, setPreset] = useState<{
    name: string;
    version: string;
    loader: LoaderId;
  } | null>(null);

  useEffect(() => {
    const h = setTimeout(() => {
      setLoading(true);
      searchModrinth({
        query: q,
        type: 'modpack',
        loader: loader === 'any' ? null : loader,
      })
        .then((r) => setHits(r.hits))
        .catch(() => setHits([]))
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(h);
  }, [q, loader]);

  const install = (hit: MrHit) => {
    const cats = hit.categories.map((c) => c.toLowerCase());
    const ld =
      PACK_LOADERS.find((l) => cats.includes(l)) ??
      ('fabric' as LoaderId);
    const ver =
      hit.versions
        .filter((v) => /^\d+\.\d+/.test(v))
        .sort()
        .at(-1) ?? '1.20.1';
    setPreset({ name: hit.title, version: ver, loader: ld });
    toast(t('toastPack'), 'ok');
  };

  return (
    <div>
      <h1 className="page-title">{t('navPacks')}</h1>
      <p className="page-sub">{t('packsHint')}</p>
      <div className="toolbar">
        <div className="search-wrap">
          <Search />
          <input
            className="search"
            placeholder={t('packsSearch')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="tabs">
          <button className={loader === 'any' ? 'on' : ''} onClick={() => setLoader('any')}>
            {t('allLoaders')}
          </button>
          {PACK_LOADERS.map((l) => (
            <button key={l} className={loader === l ? 'on' : ''} onClick={() => setLoader(l)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {loading && <p className="status">{t('search')}…</p>}
      {!loading && hits.length === 0 && <div className="empty">{t('noResults')}</div>}
      <div className="mod-grid">
        {hits.map((h) => (
          <article key={h.project_id} className="mod-card">
            {h.icon_url ? <img src={h.icon_url} alt="" /> : <div className="mod-ico" />}
            <div>
              <h4>{h.title}</h4>
              <p>{h.description}</p>
              <div className="dl">
                {formatDownloads(h.downloads)} {t('downloads')} · {h.categories.slice(0, 3).join(' · ')}
              </div>
            </div>
            <button className="btn sm primary" onClick={() => install(h)}>
              {t('installPack')}
            </button>
          </article>
        ))}
      </div>
      {preset && <CreateInstance preset={preset} onClose={() => setPreset(null)} />}
    </div>
  );
}
