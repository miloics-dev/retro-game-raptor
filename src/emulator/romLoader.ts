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
  canRunInPhaseThree: false;
}

export function createRomLoadPlan(rom: RomLibraryItem): RomLoadPlan {
  // Fase 3 prepara input/tela e fronteiras de core, mas ainda nao carrega ou executa ROM.
  return {
    rom,
    platform: rom.platform,
    canRunInPhaseThree: false,
  };
}

export function getEmulationTarget(platform: RomPlatform): SupportedPlatform | null {
  if (platform === 'unknown') {
    return null;
  }

  return platform;
}
