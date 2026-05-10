import type {
  RomFilterState,
  RomLibraryItem,
  RomOriginType,
  RomPlatform,
  RomRegion,
  RomSortMode,
  RomExtension,
  SupportedPlatform,
} from '../types/emulator';

export const supportedRomExtensions: RomExtension[] = ['.gb', '.gbc', '.nds'];

export const platformLabels: Record<RomPlatform, string> = {
  'game-boy': 'Game Boy',
  'game-boy-color': 'Game Boy Color',
  'nintendo-ds': 'Nintendo DS',
  unknown: 'Desconhecido / Outro',
};

export const regionLabels: Record<RomRegion, string> = {
  usa: 'USA',
  europe: 'Europe',
  japan: 'Japan',
  brazil: 'Brazil',
  unknown: 'Unknown',
};

export const originLabels: Record<RomOriginType, string> = {
  homebrew: 'Homebrew',
  'own-dump': 'Dump proprio',
  unknown: 'Desconhecido',
};

export const sortLabels: Record<RomSortMode, string> = {
  'added-desc': 'Data de adicao, mais recente',
  'added-asc': 'Data de adicao, mais antigo',
  'name-asc': 'Nome A-Z',
  'name-desc': 'Nome Z-A',
  platform: 'Plataforma',
  size: 'Tamanho do arquivo',
};

export const defaultFilterState: RomFilterState = {
  query: '',
  platform: 'all',
  favoritesOnly: false,
  missingOnly: false,
  recentOnly: false,
  sortMode: 'added-desc',
};

export function normalizeRomExtension(extension: string): RomExtension | string {
  const normalized = extension.trim().toLowerCase();
  return normalized.startsWith('.') ? normalized : `.${normalized}`;
}

export function isSupportedRomExtension(extension: string): extension is RomExtension {
  return supportedRomExtensions.includes(extension as RomExtension);
}

export function inferPlatformFromExtension(extension: RomExtension): SupportedPlatform {
  const platformByExtension: Record<RomExtension, SupportedPlatform> = {
    '.gb': 'game-boy',
    '.gbc': 'game-boy-color',
    '.nds': 'nintendo-ds',
  };

  return platformByExtension[extension];
}

export function createTitleFromFileName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseTags(value: string): string[] {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const tag of tags) {
    const clean = tag.trim();
    const key = clean.toLocaleLowerCase();
    if (!clean || seen.has(key)) {
      continue;
    }

    seen.add(key);
    normalized.push(clean.slice(0, 32));
  }

  return normalized.slice(0, 12);
}

export function filterAndSortLibrary(items: RomLibraryItem[], filters: RomFilterState): RomLibraryItem[] {
  const query = filters.query.trim().toLocaleLowerCase();
  const recentCutoff = Date.now() - 1000 * 60 * 60 * 24 * 14;

  const filtered = items.filter((item) => {
    if (filters.platform !== 'all' && item.platform !== filters.platform) {
      return false;
    }

    if (filters.favoritesOnly && !item.favorite) {
      return false;
    }

    if (filters.missingOnly && item.fileStatus !== 'missing') {
      return false;
    }

    if (filters.recentOnly && new Date(item.addedAt).getTime() < recentCutoff) {
      return false;
    }

    if (!query) {
      return true;
    }

    const searchable = [item.name, item.title, item.platform, platformLabels[item.platform], item.notes, ...item.tags]
      .join(' ')
      .toLocaleLowerCase();

    return searchable.includes(query);
  });

  return filtered.sort((a, b) => compareLibraryItems(a, b, filters.sortMode));
}

function compareLibraryItems(a: RomLibraryItem, b: RomLibraryItem, sortMode: RomSortMode): number {
  switch (sortMode) {
    case 'added-asc':
      return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime();
    case 'name-asc':
      return getDisplayTitle(a).localeCompare(getDisplayTitle(b));
    case 'name-desc':
      return getDisplayTitle(b).localeCompare(getDisplayTitle(a));
    case 'platform':
      return platformLabels[a.platform].localeCompare(platformLabels[b.platform]) || getDisplayTitle(a).localeCompare(getDisplayTitle(b));
    case 'size':
      return b.sizeMb - a.sizeMb;
    case 'added-desc':
    default:
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
  }
}

export function getDisplayTitle(item: RomLibraryItem): string {
  return item.title.trim() || item.name;
}
