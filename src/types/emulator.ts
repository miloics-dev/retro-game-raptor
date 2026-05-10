export type SupportedPlatform = 'game-boy' | 'game-boy-color' | 'nintendo-ds';
export type RomPlatform = SupportedPlatform | 'unknown';
export type RomExtension = '.gb' | '.gbc' | '.nds';
export type RomRegion = 'usa' | 'europe' | 'japan' | 'brazil' | 'unknown';
export type RomOriginType = 'homebrew' | 'own-dump' | 'unknown';
export type RomFileStatus = 'found' | 'missing';
export type RomSortMode = 'added-desc' | 'added-asc' | 'name-asc' | 'name-desc' | 'platform' | 'size';
export type RomPlatformSource = 'extension' | 'manual';
export type AppTheme = 'blackraptor-dark';

export interface RomFile {
  name: string;
  path: string;
  extension: RomExtension;
  sizeMb: number;
  addedAt: string;
  inferredPlatform: SupportedPlatform;
}

export interface RomCover {
  id: string;
  originalPath: string;
  storedPath: string;
  fileName: string;
  mediaType: string;
  addedAt: string;
  dataUrl?: string;
}

export interface RomMetadata extends RomFile {
  title: string;
  platform: RomPlatform;
  platformSource: RomPlatformSource;
  notes: string;
  tags: string[];
  favorite: boolean;
  region: RomRegion;
  originType: RomOriginType;
  lastMetadataUpdateAt: string;
  cover?: RomCover;
}

export interface RomLibraryItem extends RomMetadata {
  id: string;
  fileStatus: RomFileStatus;
  lastFileCheckAt: string;
  missingSince?: string;
}

export interface RomLibraryItemUpdate {
  title?: string;
  platform?: RomPlatform;
  notes?: string;
  tags?: string[];
  favorite?: boolean;
  region?: RomRegion;
  originType?: RomOriginType;
}

export interface RomFilterState {
  query: string;
  platform: RomPlatform | 'all';
  favoritesOnly: boolean;
  missingOnly: boolean;
  recentOnly: boolean;
  sortMode: RomSortMode;
}

export interface AppSettings {
  theme: AppTheme;
  dataDirectory: string;
  storageFile: string;
  coverDirectory: string;
  copiesRoms: false;
}

export interface LibraryStorageState {
  version: 2;
  items: RomLibraryItem[];
  settings: AppSettings;
  updatedAt: string;
}

export interface EmulatorCoreStatus {
  loaded: boolean;
  phase: string;
  emulation: 'not-implemented';
  message: string;
  coreLoadedLabel: string;
  plannedPlatforms: SupportedPlatform[];
  nextPhase: string;
  activePlatform?: SupportedPlatform;
}

export interface OpenRomResult {
  item: RomLibraryItem;
  state: LibraryStorageState;
}

export interface LibraryExportResult {
  filePath: string;
}

export interface LibraryImportResult {
  state: LibraryStorageState;
  importedCount: number;
  skippedDuplicateCount: number;
}

export type AppErrorCode =
  | 'UNSUPPORTED_FILE'
  | 'UNSUPPORTED_COVER_FILE'
  | 'SELECTION_CANCELLED'
  | 'METADATA_READ_FAILED'
  | 'SAVE_LIBRARY_FAILED'
  | 'LOAD_LIBRARY_FAILED'
  | 'DUPLICATE_ROM'
  | 'BRIDGE_UNAVAILABLE'
  | 'UPDATE_LIBRARY_ITEM_FAILED'
  | 'REMOVE_LIBRARY_ITEM_FAILED'
  | 'FILE_STATUS_REFRESH_FAILED'
  | 'COVER_SAVE_FAILED'
  | 'EXPORT_LIBRARY_FAILED'
  | 'IMPORT_LIBRARY_FAILED'
  | 'INVALID_LIBRARY_FILE'
  | 'RELINK_ROM_FAILED';

export interface AppBridgeError {
  code: AppErrorCode;
  message: string;
}

export type AppBridgeResult<T> = { ok: true; data: T } | { ok: false; error: AppBridgeError };

export interface AppBridge {
  openRom: () => Promise<AppBridgeResult<OpenRomResult>>;
  loadLibrary: () => Promise<AppBridgeResult<LibraryStorageState>>;
  updateRom: (id: string, updates: RomLibraryItemUpdate) => Promise<AppBridgeResult<LibraryStorageState>>;
  removeRom: (id: string) => Promise<AppBridgeResult<LibraryStorageState>>;
  refreshLibrary: () => Promise<AppBridgeResult<LibraryStorageState>>;
  selectCover: (id: string) => Promise<AppBridgeResult<LibraryStorageState>>;
  relinkRom: (id: string) => Promise<AppBridgeResult<LibraryStorageState>>;
  exportLibrary: () => Promise<AppBridgeResult<LibraryExportResult>>;
  importLibrary: () => Promise<AppBridgeResult<LibraryImportResult>>;
}
