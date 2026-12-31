export interface CfSearchHit {
  id: number;
  name: string;
  slug: string;
  summary: string;
  downloadCount: number;
  logo?: { url: string };
}

const CF = 'https://api.curseforge.com/v1';

export async function searchCurseforge(
  query: string,
  apiKey: string,
  loader?: string | null,
  version?: string | null,
): Promise<CfSearchHit[] | null> {
  if (!apiKey.trim()) return null;
  const params = new URLSearchParams({
    gameId: '432',
    searchFilter: query,
    pageSize: '24',
    sortField: '2',
    sortOrder: 'desc',
    classId: '6',
  });
  if (version) params.set('gameVersion', version);
  const loaderMap: Record<string, string> = {
    forge: '1',
    fabric: '4',
    quilt: '5',
    neoforge: '6',
  };
  if (loader && loaderMap[loader]) params.set('modLoaderType', loaderMap[loader]);
  try {
    const res = await fetch(`${CF}/mods/search?${params}`, {
      headers: { Accept: 'application/json', 'x-api-key': apiKey },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.data ?? []) as CfSearchHit[];
  } catch {
    return null;
  }
}
