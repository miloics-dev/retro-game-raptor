import type { RomLibraryItem, RomPlatform, SupportedExecutablePlatform, SupportedPlatform } from '../types/emulator';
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
  canRunInPhaseFour: boolean;
  executablePlatform: SupportedExecutablePlatform | null;
  message: string;
}

export function createRomLoadPlan(rom: RomLibraryItem): RomLoadPlan {
  const executablePlatform = getExecutablePlatformFromExtension(rom.extension);
  return {
    rom,
    platform: rom.platform,
    canRunInPhaseFour: executablePlatform !== null && rom.fileStatus === 'found',
    executablePlatform,
    message: executablePlatform
      ? 'ROM elegivel para o core experimental GB/GBC da Fase 4.'
      : 'Plataforma sem core de execucao nesta fase.',
  };
}

export function getEmulationTarget(platform: RomPlatform): SupportedPlatform | null {
  if (platform === 'unknown') {
    return null;
  }

  return platform;
}

function getExecutablePlatformFromExtension(extension: RomLibraryItem['extension']): SupportedExecutablePlatform | null {
  if (extension === '.gb') {
    return 'game-boy';
  }

  if (extension === '.gbc') {
    return 'game-boy-color';
  }

  return null;
}
