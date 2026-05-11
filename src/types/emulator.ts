export type SupportedPlatform = 'game-boy' | 'game-boy-color' | 'nintendo-ds';
export type RomPlatform = SupportedPlatform | 'unknown';
export type RomExtension = '.gb' | '.gbc' | '.nds';
export type ExecutableRomExtension = '.gb' | '.gbc';
export type RomRegion = 'usa' | 'europe' | 'japan' | 'brazil' | 'unknown';
export type RomOriginType = 'homebrew' | 'own-dump' | 'unknown';
export type RomFileStatus = 'found' | 'missing';
export type RomSortMode = 'added-desc' | 'added-asc' | 'name-asc' | 'name-desc' | 'platform' | 'size';
export type RomPlatformSource = 'extension' | 'manual';
export type AppTheme = 'blackraptor-dark';
export type VirtualButton = 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'start' | 'select';
export type DisplayScale = 'auto' | '1x' | '2x' | '3x' | '4x';
export type DisplayAspectRatio = 'original' | 'stretch' | 'fit';
export type DisplayFilter = 'pixel-perfect' | 'smooth';
export type CoreLifecycleState = 'idle' | 'unavailable' | 'loading' | 'ready' | 'running' | 'paused' | 'stopped' | 'error';
export type SupportedExecutablePlatform = 'game-boy' | 'game-boy-color';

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
  settingsFile: string;
  copiesRoms: false;
  general: GeneralSettings;
  display: DisplaySettings;
  fullscreen: FullscreenState;
  audio: AudioSettings;
  inputMapping: InputMapping;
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
  emulation: 'not-implemented' | 'experimental';
  message: string;
  coreLoadedLabel: string;
  plannedPlatforms: SupportedPlatform[];
  nextPhase: string;
  activePlatform?: SupportedPlatform;
  lifecycleState: CoreLifecycleState;
  featureSupport: CoreFeatureSupport;
}

export interface GeneralSettings {
  startWithLastSelectedRom: boolean;
  confirmBeforeRemove: boolean;
  showFullPaths: boolean;
  lastSelectedRomId?: string;
}

export interface InputMapping {
  bindings: InputBinding[];
  updatedAt: string;
}

export interface InputBinding {
  button: VirtualButton;
  keyboardCode: string;
  keyboardLabel: string;
}

export type InputButtonState = Record<VirtualButton, boolean>;

export interface InputState {
  buttons: InputButtonState;
  lastEvent?: {
    button: VirtualButton;
    pressed: boolean;
    keyboardCode?: string;
    at: string;
  };
}

export interface GamepadButtonState {
  index: number;
  pressed: boolean;
  value: number;
}

export interface GamepadConnectionState {
  connected: boolean;
  id?: string;
  index?: number;
  mapping?: string;
  buttons: GamepadButtonState[];
  axes: number[];
  updatedAt: string;
}

export interface DisplaySettings {
  scale: DisplayScale;
  aspectRatio: DisplayAspectRatio;
  filter: DisplayFilter;
  showInfoOverlay: boolean;
}

export interface AudioSettings {
  enabled: boolean;
  muted: boolean;
  volume: number;
  supported: boolean;
  lastError?: string;
}

export interface FullscreenState {
  isFullscreen: boolean;
  preferredFullscreen: boolean;
  lastChangedAt?: string;
}

export interface CoreFeatureSupport {
  romLoading: boolean;
  execution: boolean;
  audio: boolean;
  saveRam: boolean;
  saveStates: boolean;
  gamepadInput: boolean;
}

export interface CoreLifecycle {
  loadCore: () => Promise<EmulatorCoreStatus>;
  unloadCore: () => Promise<EmulatorCoreStatus>;
  loadRom: (request: RomExecutionRequest) => Promise<CoreLoadResult>;
  start: () => Promise<EmulatorCoreStatus>;
  pause: () => Promise<EmulatorCoreStatus>;
  resume: () => Promise<EmulatorCoreStatus>;
  stop: () => Promise<EmulatorCoreStatus>;
  reset: () => Promise<EmulatorCoreStatus>;
  sendInput: (input: InputState) => Promise<EmulatorCoreStatus>;
  getStatus: () => EmulatorCoreStatus;
}

export interface EmulatorCore {
  id: string;
  name: string;
  platform: SupportedPlatform;
  lifecycleState: CoreLifecycleState;
  featureSupport: CoreFeatureSupport;
}

export interface EmulatorError {
  code:
    | 'CORE_UNAVAILABLE'
    | 'CORE_INIT_FAILED'
    | 'ROM_LOAD_FAILED'
    | 'ROM_UNSUPPORTED'
    | 'ROM_MISSING'
    | 'PLAYBACK_FAILED'
    | 'INPUT_FAILED'
    | 'AUDIO_FAILED'
    | 'SAVE_UNSUPPORTED';
  message: string;
  technicalMessage?: string;
}

export interface RomBinaryPayload {
  id: string;
  name: string;
  path: string;
  extension: ExecutableRomExtension;
  platform: SupportedExecutablePlatform;
  sizeMb: number;
  byteLength: number;
  bytes: number[];
}

export interface RomExecutionRequest {
  rom: RomLibraryItem;
  binary: RomBinaryPayload;
  canvas: HTMLCanvasElement;
  audio: AudioSettings;
}

export interface CoreLoadResult {
  ok: boolean;
  status: EmulatorCoreStatus;
  runtime: EmulatorRuntimeState;
}

export interface EmulatorRuntimeState {
  lifecycleState: CoreLifecycleState;
  loaded: boolean;
  isRunning: boolean;
  isPaused: boolean;
  currentRomId?: string;
  currentRomTitle?: string;
  currentPlatform?: SupportedExecutablePlatform;
  fps?: number;
  audio: AudioSettings;
  message: string;
  error?: EmulatorError;
}

export interface EmulatorAdapter {
  id: string;
  name: string;
  supportedPlatforms: SupportedExecutablePlatform[];
  initialize: (canvas: HTMLCanvasElement, audio: AudioSettings) => Promise<EmulatorRuntimeState>;
  loadRom: (request: RomExecutionRequest) => Promise<EmulatorRuntimeState>;
  play: () => Promise<EmulatorRuntimeState>;
  pause: () => Promise<EmulatorRuntimeState>;
  resume: () => Promise<EmulatorRuntimeState>;
  reset: () => Promise<EmulatorRuntimeState>;
  stop: () => Promise<EmulatorRuntimeState>;
  sendInput: (input: InputState) => Promise<EmulatorRuntimeState>;
  getRuntimeState: () => EmulatorRuntimeState;
}

export interface PlayerControlsState {
  canLoad: boolean;
  canPlay: boolean;
  canPause: boolean;
  canResume: boolean;
  canReset: boolean;
  canStop: boolean;
  canUseAudio: boolean;
}

export interface SaveStateMetadata {
  id: string;
  romId: string;
  label: string;
  createdAt: string;
  sizeKb?: number;
}

export interface PlayerScreenState {
  selectedRomId?: string;
  title?: string;
  platform?: RomPlatform;
  coreState: CoreLifecycleState;
  canRun: boolean;
}

export interface AppSettingsUpdate {
  general?: Partial<GeneralSettings>;
  display?: Partial<DisplaySettings>;
  fullscreen?: Partial<FullscreenState>;
  audio?: Partial<AudioSettings>;
  inputMapping?: InputMapping;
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

export interface FullscreenResult {
  fullscreen: FullscreenState;
  settings: AppSettings;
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
  | 'RELINK_ROM_FAILED'
  | 'LOAD_SETTINGS_FAILED'
  | 'SAVE_SETTINGS_FAILED'
  | 'FULLSCREEN_FAILED'
  | 'ROM_BINARY_READ_FAILED'
  | 'ROM_EXECUTION_UNSUPPORTED'
  | 'ROM_FILE_MISSING';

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
  loadSettings: () => Promise<AppBridgeResult<AppSettings>>;
  updateSettings: (updates: AppSettingsUpdate) => Promise<AppBridgeResult<AppSettings>>;
  resetInputMapping: () => Promise<AppBridgeResult<AppSettings>>;
  toggleFullscreen: () => Promise<AppBridgeResult<FullscreenResult>>;
  readRomBinary: (id: string) => Promise<AppBridgeResult<RomBinaryPayload>>;
}
