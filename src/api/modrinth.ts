export interface MrHit {
  project_id: string;
  slug: string;
  title: string;
  description: string;
  icon_url: string | null;
  downloads: number;
  categories: string[];
  versions: string[];
  project_type: 'mod' | 'modpack' | string;
}

export interface MrVersion {
  id: string;
  name: string;
  version_number: string;
  loaders: string[];
  game_versions: string[];
  files: { url: string; filename: string; primary: boolean }[];
}

const API = 'https://api.modrinth.com/v2';

export async function searchModrinth(opts: {
  query: string;
  type: 'mod' | 'modpack';
  loader?: string | null;
  version?: string | null;
  offset?: number;
}): Promise<{ hits: MrHit[]; total: number }> {
  const facets: string[][] = [[`project_type:${opts.type}`]];
  if (opts.loader && opts.loader !== 'vanilla') {
    facets.push([`categories:${opts.loader}`]);
  }
  if (opts.version) {
    facets.push([`versions:${opts.version}`]);
  }
  const params = new URLSearchParams({
    query: opts.query,
    limit: '24',
    offset: String(opts.offset ?? 0),
    index: opts.query.trim() ? 'relevance' : 'downloads',
    facets: JSON.stringify(facets),
  });
  const res = await fetch(`${API}/search?${params}`);
  if (!res.ok) throw new Error('Modrinth ' + res.status);
  const data = await res.json();
  return { hits: data.hits as MrHit[], total: data.total_hits as number };
}

export async function latestVersion(
  projectId: string,
  loader?: string | null,
  mc?: string | null,
): Promise<MrVersion | null> {
  const params = new URLSearchParams();
  if (loader && loader !== 'vanilla') {
    params.set('loaders', JSON.stringify([loader]));
  }
  if (mc) params.set('game_versions', JSON.stringify([mc]));
  const res = await fetch(`${API}/project/${projectId}/version?${params}`);
  if (!res.ok) return null;
  const versions = (await res.json()) as MrVersion[];
  return versions[0] ?? null;
}

export function formatDownloads(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(n >= 10_000 ? 0 : 1) + 'K';
  return String(n);
}
