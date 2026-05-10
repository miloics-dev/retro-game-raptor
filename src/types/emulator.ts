export type SupportedPlatform = 'game-boy' | 'game-boy-color' | 'nintendo-ds';

export interface RomFile {
  name: string;
  path: string;
  extension: '.gb' | '.gbc' | '.nds';
  sizeMb: number;
  addedAt: string;
  platform: SupportedPlatform;
}

export type RomMetadata = RomFile;

export interface EmulatorCoreStatus {
  loaded: boolean;
  message: string;
  plannedPlatforms: SupportedPlatform[];
  activePlatform?: SupportedPlatform;
}

export interface OpenRomResult {
  rom: RomMetadata;
  library: RomMetadata[];
}

export type AppErrorCode =
  | 'UNSUPPORTED_FILE'
  | 'SELECTION_CANCELLED'
  | 'METADATA_READ_FAILED'
  | 'SAVE_LIBRARY_FAILED'
  | 'LOAD_LIBRARY_FAILED'
  | 'DUPLICATE_ROM'
  | 'BRIDGE_UNAVAILABLE';

export interface AppBridgeError {
  code: AppErrorCode;
  message: string;
}

export type AppBridgeResult<T> = { ok: true; data: T } | { ok: false; error: AppBridgeError };

export interface AppBridge {
  openRom: () => Promise<AppBridgeResult<OpenRomResult>>;
  loadRecentLibrary: () => Promise<AppBridgeResult<RomMetadata[]>>;
  removeRom: (filePath: string) => Promise<AppBridgeResult<RomMetadata[]>>;
}
