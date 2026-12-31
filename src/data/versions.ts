import type { LoaderId } from '../types';

export interface McVersion {
  id: string;
  type: 'release' | 'snapshot';
}

export const MC_VERSIONS: McVersion[] = [
  { id: '26.4.1', type: 'release' },
  { id: '26.1.1', type: 'release' },
  { id: '1.21.11', type: 'release' },
  { id: '1.21.10', type: 'release' },
  { id: '1.21.8', type: 'release' },
  { id: '1.21.5', type: 'release' },
  { id: '1.21.4', type: 'release' },
  { id: '1.21.3', type: 'release' },
  { id: '1.21.1', type: 'release' },
  { id: '1.21', type: 'release' },
  { id: '1.20.6', type: 'release' },
  { id: '1.20.4', type: 'release' },
  { id: '1.20.1', type: 'release' },
  { id: '1.19.4', type: 'release' },
  { id: '1.19.2', type: 'release' },
  { id: '1.18.2', type: 'release' },
  { id: '1.17.1', type: 'release' },
  { id: '1.16.5', type: 'release' },
  { id: '1.15.2', type: 'release' },
  { id: '1.14.4', type: 'release' },
  { id: '1.13.2', type: 'release' },
  { id: '1.12.2', type: 'release' },
  { id: '1.8.9', type: 'release' },
  { id: '1.7.10', type: 'release' },
];

export interface LoaderInfo {
  id: LoaderId;
  name: string;
  blurbRu: string;
  blurbEn: string;
  modrinth: string | null;
}

export const LOADERS: LoaderInfo[] = [
  {
    id: 'vanilla',
    name: 'Vanilla',
    blurbRu: 'Чистый Minecraft без модов',
    blurbEn: 'Stock Minecraft, no mods',
    modrinth: null,
  },
  {
    id: 'fabric',
    name: 'Fabric',
    blurbRu: 'Лёгкий и быстрый загрузчик',
    blurbEn: 'Lightweight, fast loader',
    modrinth: 'fabric',
  },
  {
    id: 'forge',
    name: 'Forge',
    blurbRu: 'Классика моддинга',
    blurbEn: 'The classic modding API',
    modrinth: 'forge',
  },
  {
    id: 'neoforge',
    name: 'NeoForge',
    blurbRu: 'Современный наследник Forge',
    blurbEn: 'Modern Forge successor',
    modrinth: 'neoforge',
  },
  {
    id: 'quilt',
    name: 'Quilt',
    blurbRu: 'Форк Fabric с расширениями',
    blurbEn: 'Fabric fork with extras',
    modrinth: 'quilt',
  },
];

const FORGE_MAP: Record<string, string> = {
  '1.21.4': '54.1.0',
  '1.21.3': '53.0.37',
  '1.21.1': '52.0.47',
  '1.21': '51.0.33',
  '1.20.6': '50.1.0',
  '1.20.4': '49.1.0',
  '1.20.1': '47.3.11',
  '1.19.4': '45.3.0',
  '1.19.2': '43.4.4',
  '1.18.2': '40.2.21',
  '1.17.1': '37.1.1',
  '1.16.5': '36.2.39',
  '1.12.2': '14.23.5.2860',
  '1.8.9': '11.15.1.2318',
  '1.7.10': '10.13.4.1614',
};

const NEOFORGE_MAP: Record<string, string> = {
  '1.21.4': '21.4.47-beta',
  '1.21.3': '21.3.66',
  '1.21.1': '21.1.80',
  '1.21': '21.0.143',
  '1.20.6': '20.6.119',
  '1.20.4': '20.4.237',
  '1.20.1': '20.4.237',
};

export function defaultLoaderVersion(loader: LoaderId, mc: string): string {
  switch (loader) {
    case 'vanilla':
      return '';
    case 'fabric':
      return mc.startsWith('26') ? '0.17.2' : '0.16.10';
    case 'quilt':
      return '0.27.1';
    case 'forge':
      return FORGE_MAP[mc] || 'latest';
    case 'neoforge':
      return NEOFORGE_MAP[mc] || 'latest';
  }
}

export function loadersForVersion(mc: string): LoaderId[] {
  const all: LoaderId[] = ['vanilla', 'fabric', 'forge', 'neoforge', 'quilt'];
  if (mc === '1.7.10' || mc === '1.8.9' || mc === '1.12.2' || mc === '1.13.2') {
    return ['vanilla', 'forge'];
  }
  if (mc === '1.16.5' || mc === '1.17.1' || mc === '1.18.2') {
    return ['vanilla', 'fabric', 'forge', 'quilt'];
  }
  return all;
}
