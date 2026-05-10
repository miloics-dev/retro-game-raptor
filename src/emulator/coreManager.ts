import type { EmulatorCoreStatus, RomMetadata, SupportedPlatform } from '../types/emulator';

export interface EmulatorCore {
  id: string;
  platform: SupportedPlatform;
  status: EmulatorCoreStatus;
}

export interface CoreLoadRequest {
  platform: SupportedPlatform;
  rom: RomMetadata;
}

export function getInitialCoreStatus(): EmulatorCoreStatus {
  return {
    loaded: false,
    message: 'Nenhum core de emulacao carregado nesta fase.',
    plannedPlatforms: ['game-boy', 'game-boy-color', 'nintendo-ds'],
  };
}

export async function loadCore(_request: CoreLoadRequest): Promise<EmulatorCore> {
  // Fase futura: resolver core por plataforma, inicializar runtime e conectar renderer/input/audio.
  throw new Error('Core loading is not implemented in Phase 1.');
}

export async function unloadCore(): Promise<EmulatorCoreStatus> {
  // Fase futura: liberar memoria do core, salvar estado pendente e limpar buffers de renderizacao.
  return getInitialCoreStatus();
}
