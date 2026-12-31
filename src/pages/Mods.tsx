import { useEffect, useMemo, useState } from 'react';
import { Search, Download, Folder } from 'lucide-react';
import { useStore } from '../store';
import { searchModrinth, latestVersion, formatDownloads, type MrHit } from '../api/modrinth';
import { searchCurseforge, type CfSearchHit } from '../api/curseforge';
import { CURSEFORGE_CATALOG } from '../data/curseforgeCatalog';
import { uid } from '../api/uuid';
import type { InstalledMod } from '../types';

type Tab = 'modrinth' | 'curseforge' | 'local';

export function Mods() {
  const { t, lang, instances, activeInstance, setActiveInstance, addMod, toast, settings } =
    useStore();
  const [tab, setTab] = useState<Tab>('modrinth');
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<MrHit[]>([]);
  const [cfHits, setCfHits] = useState<CfSearchHit[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const inst = activeInstance ?? instances[0] ?? null;

  useEffect(() => {
    if (tab !== 'modrinth') return;
    const h = setTimeout(() => {
      setLoading(true);
      searchModrinth({
        query: q,
        type: 'mod',
        loader: inst && inst.loader !== 'vanilla' ? inst.loader : null,
        version: inst?.version ?? null,
      })
        .then((r) => setHits(r.hits))
        .catch(() => setHits([]))
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(h);
  }, [q, tab, inst?.id, inst?.loader, inst?.version]);

  useEffect(() => {
    if (tab !== 'curseforge') return;
    if (!settings.curseforgeKey.trim()) {
      setCfHits(null);
      return;
    }
    const h = setTimeout(() => {
      setLoading(true);
      searchCurseforge(
        q,
        settings.curseforgeKey,
        inst && inst.loader !== 'vanilla' ? inst.loader : null,
        inst?.version ?? null,
      )
        .then(setCfHits)
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(h);
  }, [q, tab, settings.curseforgeKey, inst?.id, inst?.loader, inst?.version]);

  const catalog = useMemo(() => {
    const query = q.trim().toLowerCase();
    return CURSEFORGE_CATALOG.filter((m) => {
      const okQ = !query || m.name.toLowerCase().includes(query) || m.slug.includes(query);
      const okL = !inst || inst.loader === 'vanilla' || m.loaders.includes(inst.loader);
      return okQ && okL;
    });
  }, [q, inst]);

  const installMr = async (hit: MrHit) => {
    if (!inst) {
      toast(t('toastNeedInstance'), 'err');
      return;
    }
    setBusy(hit.project_id);
    try {
      const ver = await latestVersion(
        hit.project_id,
        inst.loader === 'vanilla' ? null : inst.loader,
        inst.version,
      );
      const file = ver?.files.find((f) => f.primary) ?? ver?.files[0];
      const mod: InstalledMod = {
        id: hit.project_id,
        slug: hit.slug,
        name: hit.title,
        version: ver?.version_number ?? 'latest',
        source: 'modrinth',
        icon: hit.icon_url ?? undefined,
        fileName: file?.filename ?? `${hit.slug}.jar`,
        enabled: true,
        description: hit.description,
        projectId: hit.project_id,
      };
      addMod(inst.id, mod);
      toast(t('toastInstalled'), 'ok');
    } finally {
      setBusy(null);
    }
  };

  const installCf = (name: string, slug: string, icon?: string) => {
    if (!inst) {
      toast(t('toastNeedInstance'), 'err');
      return;
    }
    addMod(inst.id, {
      id: 'cf-' + slug,
      slug,
      name,
      version: inst.version,
      source: 'curseforge',
      icon,
      fileName: `${slug}.jar`,
      enabled: true,
    });
    toast(t('toastInstalled'), 'ok');
  };

  const onFiles = (files: FileList | File[]) => {
    if (!inst) {
      toast(t('toastNeedInstance'), 'err');
      return;
    }
    const jars = [...files].filter((f) => f.name.toLowerCase().endsWith('.jar'));
    jars.forEach((f) => {
      addMod(inst.id, {
        id: uid(),
        name: f.name.replace(/\.jar$/i, ''),
        version: 'local',
        source: 'local',
        fileName: f.name,
        enabled: true,
      });
    });
    if (jars.length) toast(t('toastLocal'), 'ok');
  };

  return (
    <div>
      <h1 className="page-title">{t('navMods')}</h1>
      <p className="page-sub">{t('localHint')}</p>

      <div className="toolbar">
        <div className="tabs">
          {(['modrinth', 'curseforge', 'local'] as Tab[]).map((id) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {t(id)}
            </button>
          ))}
        </div>
        <div className="search-wrap">
          <Search />
          <input
            className="search"
            placeholder={t('modsSearch')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="field" style={{ minWidth: 180 }}>
          <select
            value={inst?.id ?? ''}
            onChange={(e) => setActiveInstance(e.target.value)}
            style={{ height: 44 }}
          >
            {instances.length === 0 && <option value="">{t('noInstance')}</option>}
            {instances.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} · {i.loader} {i.version}
              </option>
            ))}
          </select>
        </div>
      </div>

      {tab === 'modrinth' && (
        <>
          {loading && <p className="status">{t('search')}…</p>}
          {!loading && hits.length === 0 && <div className="empty">{t('noResults')}</div>}
          <div className="mod-grid">
            {hits.map((h) => {
              const on = inst?.mods.some((m) => m.id === h.project_id);
              return (
                <article key={h.project_id} className="mod-card">
                  {h.icon_url ? (
                    <img src={h.icon_url} alt="" />
                  ) : (
                    <div className="mod-ico" />
                  )}
                  <div>
                    <h4>{h.title}</h4>
                    <p>{h.description}</p>
                    <div className="dl">
                      {formatDownloads(h.downloads)} {t('downloads')}
                    </div>
                  </div>
                  <button
                    className={'btn sm ' + (on ? 'ghost' : 'primary')}
                    disabled={!!on || busy === h.project_id}
                    onClick={() => installMr(h)}
                  >
                    {on ? t('installed') : busy === h.project_id ? '…' : t('install')}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === 'curseforge' && (
        <>
          {!settings.curseforgeKey && (
            <p className="page-sub">{lang === 'ru' ? t('cfKeyHint') : t('cfKeyHint')}</p>
          )}
          {cfHits && cfHits.length > 0 ? (
            <div className="mod-grid">
              {cfHits.map((h) => {
                const on = inst?.mods.some((m) => m.slug === h.slug);
                return (
                  <article key={h.id} className="mod-card">
                    {h.logo?.url ? <img src={h.logo.url} alt="" /> : <div className="mod-ico" />}
                    <div>
                      <h4>{h.name}</h4>
                      <p>{h.summary}</p>
                      <div className="dl">
                        {formatDownloads(h.downloadCount)} {t('downloads')}
                      </div>
                    </div>
                    <button
                      className={'btn sm ' + (on ? 'ghost' : 'primary')}
                      disabled={!!on}
                      onClick={() => installCf(h.name, h.slug, h.logo?.url)}
                    >
                      {on ? t('installed') : t('install')}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mod-grid">
              {catalog.map((m) => {
                const on = inst?.mods.some((x) => x.id === m.id || x.slug === m.slug);
                return (
                  <article key={m.id} className="mod-card">
                    <div className="mod-ico" style={{ display: 'grid', placeItems: 'center' }}>
                      <Download size={18} />
                    </div>
                    <div>
                      <h4>{m.name}</h4>
                      <p>{lang === 'ru' ? m.description : m.descriptionEn}</p>
                      <div className="dl">
                        {m.downloads} · {m.loaders.join(', ')}
                      </div>
                    </div>
                    <button
                      className={'btn sm ' + (on ? 'ghost' : 'primary')}
                      disabled={!!on}
                      onClick={() => installCf(m.name, m.slug)}
                    >
                      {on ? t('installed') : t('install')}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'local' && (
        <LocalDrop
          onFiles={onFiles}
          label={t('dropJars')}
          orBrowse={t('orBrowse')}
          browse={t('browse')}
        />
      )}
    </div>
  );
}

function LocalDrop({
  onFiles,
  label,
  orBrowse,
  browse,
}: {
  onFiles: (files: FileList | File[]) => void;
  label: string;
  orBrowse: string;
  browse: string;
}) {
  const [hot, setHot] = useState(false);
  return (
    <label
      className={'drop' + (hot ? ' hot' : '')}
      onDragOver={(e) => {
        e.preventDefault();
        setHot(true);
      }}
      onDragLeave={() => setHot(false)}
      onDrop={(e) => {
        e.preventDefault();
        setHot(false);
        onFiles(e.dataTransfer.files);
      }}
    >
      <Folder size={28} />
      <strong>{label}</strong>
      <span>{orBrowse}</span>
      <span className="btn ghost sm">{browse}</span>
      <input
        type="file"
        accept=".jar"
        multiple
        onChange={(e) => e.target.files && onFiles(e.target.files)}
      />
    </label>
  );
}
