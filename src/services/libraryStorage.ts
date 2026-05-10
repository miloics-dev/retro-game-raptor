import type {
  AppSettings,
  LibraryStorageState,
  RomExtension,
  RomLibraryItem,
  RomPlatform,
  RomRegion,
  RomOriginType,
  RomFileStatus,
  RomPlatformSource,
} from '../types/emulator';
import { createTitleFromFileName, inferPlatformFromExtension, isSupportedRomExtension, normalizeTags } from './romMetadata';

export const libraryStorageVersion = 2;

interface MigrationContext {
  createId: () => string;
  now: () => string;
  settings: AppSettings;
}

export function createDefaultSettings(dataDirectory: string, storageFile: string, coverDirectory: string): AppSettings {
  return {
    theme: 'blackraptor-dark',
    dataDirectory,
    storageFile,
    coverDirectory,
    copiesRoms: false,
  };
}

export function createEmptyLibraryState(settings: AppSettings, now: string): LibraryStorageState {
  return {
    version: libraryStorageVersion,
    items: [],
    settings,
    updatedAt: now,
  };
}

export function migrateLibraryStorage(input: unknown, context: MigrationContext): LibraryStorageState {
  if (Array.isArray(input)) {
    return {
      version: libraryStorageVersion,
      items: input.map((item) => migrateLegacyItem(item, context)).filter((item): item is RomLibraryItem => Boolean(item)),
      settings: context.settings,
      updatedAt: context.now(),
    };
  }

  if (isRecord(input) && input.version === libraryStorageVersion && Array.isArray(input.items)) {
    return {
      version: libraryStorageVersion,
      items: input.items.map((item) => migrateVersionTwoItem(item, context)).filter((item): item is RomLibraryItem => Boolean(item)),
      settings: context.settings,
      updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : context.now(),
    };
  }

  return createEmptyLibraryState(context.settings, context.now());
}

export function stripVolatileLibraryState(state: LibraryStorageState): LibraryStorageState {
  return {
    ...state,
    items: state.items.map((item) => ({
      ...item,
      cover: item.cover
        ? {
            ...item.cover,
            dataUrl: undefined,
          }
        : undefined,
    })),
  };
}

export function sanitizeLibraryUpdateValue(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 160) : fallback;
}

function migrateLegacyItem(value: unknown, context: MigrationContext): RomLibraryItem | null {
  if (!isRecord(value)) {
    return null;
  }

  const extension = typeof value.extension === 'string' && isSupportedRomExtension(value.extension) ? value.extension : null;
  if (!extension) {
    return null;
  }

  const inferredPlatform = inferPlatformFromExtension(extension);
  const name = typeof value.name === 'string' ? value.name : 'ROM sem nome';
  const addedAt = typeof value.addedAt === 'string' ? value.addedAt : context.now();

  return {
    id: context.createId(),
    name,
    path: typeof value.path === 'string' ? value.path : '',
    extension,
    sizeMb: typeof value.sizeMb === 'number' ? value.sizeMb : 0,
    addedAt,
    inferredPlatform,
    title: createTitleFromFileName(name),
    platform: readPlatform(value.platform, inferredPlatform),
    platformSource: 'extension',
    notes: '',
    tags: [],
    favorite: false,
    region: 'unknown',
    originType: 'unknown',
    lastMetadataUpdateAt: addedAt,
    fileStatus: 'found',
    lastFileCheckAt: context.now(),
  };
}

function migrateVersionTwoItem(value: unknown, context: MigrationContext): RomLibraryItem | null {
  if (!isRecord(value)) {
    return null;
  }

  const extension = typeof value.extension === 'string' && isSupportedRomExtension(value.extension) ? value.extension : null;
  if (!extension) {
    return null;
  }

  const name = typeof value.name === 'string' ? value.name : 'ROM sem nome';
  const inferredPlatform = inferPlatformFromExtension(extension);
  const addedAt = typeof value.addedAt === 'string' ? value.addedAt : context.now();
  const platform = readPlatform(value.platform, inferredPlatform);

  return {
    id: typeof value.id === 'string' ? value.id : context.createId(),
    name,
    path: typeof value.path === 'string' ? value.path : '',
    extension,
    sizeMb: typeof value.sizeMb === 'number' ? value.sizeMb : 0,
    addedAt,
    inferredPlatform,
    title: typeof value.title === 'string' ? value.title : createTitleFromFileName(name),
    platform,
    platformSource: readPlatformSource(value.platformSource, platform === inferredPlatform ? 'extension' : 'manual'),
    notes: typeof value.notes === 'string' ? value.notes : '',
    tags: Array.isArray(value.tags) ? normalizeTags(value.tags.filter((tag): tag is string => typeof tag === 'string')) : [],
    favorite: typeof value.favorite === 'boolean' ? value.favorite : false,
    region: readRegion(value.region),
    originType: readOriginType(value.originType),
    lastMetadataUpdateAt: typeof value.lastMetadataUpdateAt === 'string' ? value.lastMetadataUpdateAt : addedAt,
    cover: readCover(value.cover),
    fileStatus: readFileStatus(value.fileStatus),
    lastFileCheckAt: typeof value.lastFileCheckAt === 'string' ? value.lastFileCheckAt : context.now(),
    missingSince: typeof value.missingSince === 'string' ? value.missingSince : undefined,
  };
}

function readCover(value: unknown): RomLibraryItem['cover'] {
  if (!isRecord(value)) {
    return undefined;
  }

  if (
    typeof value.id !== 'string' ||
    typeof value.originalPath !== 'string' ||
    typeof value.storedPath !== 'string' ||
    typeof value.fileName !== 'string' ||
    typeof value.mediaType !== 'string' ||
    typeof value.addedAt !== 'string'
  ) {
    return undefined;
  }

  return {
    id: value.id,
    originalPath: value.originalPath,
    storedPath: value.storedPath,
    fileName: value.fileName,
    mediaType: value.mediaType,
    addedAt: value.addedAt,
  };
}

function readPlatform(value: unknown, fallback: RomPlatform): RomPlatform {
  return value === 'game-boy' || value === 'game-boy-color' || value === 'nintendo-ds' || value === 'unknown' ? value : fallback;
}

function readPlatformSource(value: unknown, fallback: RomPlatformSource): RomPlatformSource {
  return value === 'extension' || value === 'manual' ? value : fallback;
}

function readRegion(value: unknown): RomRegion {
  return value === 'usa' || value === 'europe' || value === 'japan' || value === 'brazil' || value === 'unknown' ? value : 'unknown';
}

function readOriginType(value: unknown): RomOriginType {
  return value === 'homebrew' || value === 'own-dump' || value === 'unknown' ? value : 'unknown';
}

function readFileStatus(value: unknown): RomFileStatus {
  return value === 'found' || value === 'missing' ? value : 'found';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}
