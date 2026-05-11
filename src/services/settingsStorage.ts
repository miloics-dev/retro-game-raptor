import type {
  AppSettings,
  AppSettingsUpdate,
  AudioSettings,
  DisplayAspectRatio,
  DisplayFilter,
  DisplayScale,
  FullscreenState,
  GeneralSettings,
  InputBinding,
  InputMapping,
  VirtualButton,
} from '../types/emulator';

export const settingsStorageVersion = 1;

export const virtualButtons: VirtualButton[] = ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'];

export const virtualButtonLabels: Record<VirtualButton, string> = {
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
  a: 'A',
  b: 'B',
  start: 'Start',
  select: 'Select',
};

export function createDefaultInputMapping(now = new Date().toISOString()): InputMapping {
  return {
    updatedAt: now,
    bindings: [
      { button: 'up', keyboardCode: 'ArrowUp', keyboardLabel: 'ArrowUp' },
      { button: 'down', keyboardCode: 'ArrowDown', keyboardLabel: 'ArrowDown' },
      { button: 'left', keyboardCode: 'ArrowLeft', keyboardLabel: 'ArrowLeft' },
      { button: 'right', keyboardCode: 'ArrowRight', keyboardLabel: 'ArrowRight' },
      { button: 'a', keyboardCode: 'KeyZ', keyboardLabel: 'Z' },
      { button: 'b', keyboardCode: 'KeyX', keyboardLabel: 'X' },
      { button: 'start', keyboardCode: 'Enter', keyboardLabel: 'Enter' },
      { button: 'select', keyboardCode: 'ShiftRight', keyboardLabel: 'ShiftRight' },
    ],
  };
}

export function createDefaultSettings(
  dataDirectory: string,
  storageFile: string,
  coverDirectory: string,
  settingsFile = '',
): AppSettings {
  return {
    theme: 'blackraptor-dark',
    dataDirectory,
    storageFile,
    coverDirectory,
    settingsFile,
    copiesRoms: false,
    general: {
      startWithLastSelectedRom: true,
      confirmBeforeRemove: true,
      showFullPaths: false,
    },
    display: {
      scale: 'auto',
      aspectRatio: 'fit',
      filter: 'pixel-perfect',
      showInfoOverlay: true,
    },
    fullscreen: createDefaultFullscreenState(),
    audio: createDefaultAudioSettings(),
    inputMapping: createDefaultInputMapping(),
  };
}

export function createDefaultAudioSettings(): AudioSettings {
  return {
    enabled: true,
    muted: false,
    volume: 1,
    supported: true,
  };
}

export function createDefaultFullscreenState(): FullscreenState {
  return {
    isFullscreen: false,
    preferredFullscreen: false,
  };
}

export function migrateAppSettings(input: unknown, defaults: AppSettings): AppSettings {
  if (!isRecord(input)) {
    return defaults;
  }

  const candidateSettings = isRecord(input.settings) ? input.settings : input;

  return mergeAppSettings(defaults, {
    general: readGeneralSettings(candidateSettings.general),
    display: readDisplaySettings(candidateSettings.display),
    fullscreen: readFullscreenState(candidateSettings.fullscreen),
    audio: readAudioSettings(candidateSettings.audio),
    inputMapping: readInputMapping(candidateSettings.inputMapping, defaults.inputMapping),
  });
}

export function mergeAppSettings(current: AppSettings, updates: AppSettingsUpdate): AppSettings {
  return {
    ...current,
    theme: 'blackraptor-dark',
    copiesRoms: false,
    general: {
      ...current.general,
      ...readGeneralSettings(updates.general),
    },
    display: {
      ...current.display,
      ...readDisplaySettings(updates.display),
    },
    fullscreen: {
      ...current.fullscreen,
      ...readFullscreenState(updates.fullscreen),
    },
    audio: {
      ...current.audio,
      ...readAudioSettings(updates.audio),
    },
    inputMapping: updates.inputMapping ? readInputMapping(updates.inputMapping, current.inputMapping) : current.inputMapping,
  };
}

export function serializeAppSettings(settings: AppSettings): { version: number; settings: AppSettings; updatedAt: string } {
  return {
    version: settingsStorageVersion,
    settings,
    updatedAt: new Date().toISOString(),
  };
}

function readGeneralSettings(value: unknown): Partial<GeneralSettings> {
  if (!isRecord(value)) {
    return {};
  }

  return {
    startWithLastSelectedRom:
      typeof value.startWithLastSelectedRom === 'boolean' ? value.startWithLastSelectedRom : undefined,
    confirmBeforeRemove: typeof value.confirmBeforeRemove === 'boolean' ? value.confirmBeforeRemove : undefined,
    showFullPaths: typeof value.showFullPaths === 'boolean' ? value.showFullPaths : undefined,
    lastSelectedRomId: typeof value.lastSelectedRomId === 'string' ? value.lastSelectedRomId : undefined,
  };
}

function readDisplaySettings(value: unknown): Partial<AppSettings['display']> {
  if (!isRecord(value)) {
    return {};
  }

  return {
    scale: isDisplayScale(value.scale) ? value.scale : undefined,
    aspectRatio: isDisplayAspectRatio(value.aspectRatio) ? value.aspectRatio : undefined,
    filter: isDisplayFilter(value.filter) ? value.filter : undefined,
    showInfoOverlay: typeof value.showInfoOverlay === 'boolean' ? value.showInfoOverlay : undefined,
  };
}

function readFullscreenState(value: unknown): Partial<FullscreenState> {
  if (!isRecord(value)) {
    return {};
  }

  return {
    isFullscreen: typeof value.isFullscreen === 'boolean' ? value.isFullscreen : undefined,
    preferredFullscreen: typeof value.preferredFullscreen === 'boolean' ? value.preferredFullscreen : undefined,
    lastChangedAt: typeof value.lastChangedAt === 'string' ? value.lastChangedAt : undefined,
  };
}

function readAudioSettings(value: unknown): Partial<AudioSettings> {
  if (!isRecord(value)) {
    return {};
  }

  const volume = typeof value.volume === 'number' ? Math.min(1, Math.max(0, value.volume)) : undefined;

  return {
    enabled: typeof value.enabled === 'boolean' ? value.enabled : undefined,
    muted: typeof value.muted === 'boolean' ? value.muted : undefined,
    volume,
    supported: typeof value.supported === 'boolean' ? value.supported : undefined,
    lastError: typeof value.lastError === 'string' ? value.lastError : undefined,
  };
}

function readInputMapping(value: unknown, fallback: InputMapping): InputMapping {
  if (!isRecord(value) || !Array.isArray(value.bindings)) {
    return fallback;
  }

  const byButton = new Map<VirtualButton, InputBinding>();
  for (const binding of value.bindings) {
    if (!isRecord(binding) || !isVirtualButton(binding.button)) {
      continue;
    }

    if (typeof binding.keyboardCode !== 'string' || typeof binding.keyboardLabel !== 'string') {
      continue;
    }

    byButton.set(binding.button, {
      button: binding.button,
      keyboardCode: binding.keyboardCode,
      keyboardLabel: binding.keyboardLabel,
    });
  }

  const defaultByButton = new Map(fallback.bindings.map((binding) => [binding.button, binding]));
  return {
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date().toISOString(),
    bindings: virtualButtons.map((button) => byButton.get(button) ?? defaultByButton.get(button) ?? createDefaultInputMapping().bindings[0]),
  };
}

function isVirtualButton(value: unknown): value is VirtualButton {
  return typeof value === 'string' && virtualButtons.includes(value as VirtualButton);
}

function isDisplayScale(value: unknown): value is DisplayScale {
  return value === 'auto' || value === '1x' || value === '2x' || value === '3x' || value === '4x';
}

function isDisplayAspectRatio(value: unknown): value is DisplayAspectRatio {
  return value === 'original' || value === 'stretch' || value === 'fit';
}

function isDisplayFilter(value: unknown): value is DisplayFilter {
  return value === 'pixel-perfect' || value === 'smooth';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}
