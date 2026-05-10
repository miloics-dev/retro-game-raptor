import type { RomLibraryItem, RomPlatform, SupportedPlatform } from '../types/emulator';
import {
  inferPlatformFromExtension,
  isSupportedRomExtension,
  normalizeRomExtension,
  platformLabels,
  supportedRomExtensions,
} from '../services/romMetadata';

export { inferPlatformFromExtension, isSupportedRomExtension, normalizeRomExtension, platformLabels, supportedRomExtensions };

export interface RomLoadPlan {
  rom: RomLibraryItem;
  platform: RomPlatform;
  canRunInPhaseOne: false;
}

export function createRomLoadPlan(rom: RomLibraryItem): RomLoadPlan {
  // Fase 2 continua apenas organizando metadados e preparando a fronteira do core futuro.
  return {
    rom,
    platform: rom.platform,
    canRunInPhaseOne: false,
  };
}

export function getEmulationTarget(platform: RomPlatform): SupportedPlatform | null {
  if (platform === 'unknown') {
    return null;
  }

  return platform;
}
