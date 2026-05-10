import type { RomMetadata, SupportedPlatform } from '../types/emulator';

export const supportedRomExtensions = ['.gb', '.gbc', '.nds'] as const;

export const platformLabels: Record<SupportedPlatform, string> = {
  'game-boy': 'Game Boy',
  'game-boy-color': 'Game Boy Color',
  'nintendo-ds': 'Nintendo DS experimental futuro',
};

export function normalizeRomExtension(extension: string): RomMetadata['extension'] | string {
  const normalized = extension.trim().toLowerCase();
  return normalized.startsWith('.') ? normalized : `.${normalized}`;
}

export function isSupportedRomExtension(extension: string): extension is RomMetadata['extension'] {
  return supportedRomExtensions.includes(extension as RomMetadata['extension']);
}

export function inferPlatformFromExtension(extension: RomMetadata['extension']): SupportedPlatform {
  const platformByExtension: Record<RomMetadata['extension'], SupportedPlatform> = {
    '.gb': 'game-boy',
    '.gbc': 'game-boy-color',
    '.nds': 'nintendo-ds',
  };

  return platformByExtension[extension];
}

export interface RomLoadPlan {
  rom: RomMetadata;
  platform: SupportedPlatform;
  canRunInPhaseOne: false;
}

export function createRomLoadPlan(rom: RomMetadata): RomLoadPlan {
  // Fase 1 registra metadados e prepara a fronteira para o core futuro, sem ler bytes de ROM.
  return {
    rom,
    platform: rom.platform,
    canRunInPhaseOne: false,
  };
}
