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
    phase: 'Fase 2 - Biblioteca Local',
    emulation: 'not-implemented',
    message: 'Emulacao nao implementada nesta fase.',
    coreLoadedLabel: 'Nenhum',
    plannedPlatforms: ['game-boy', 'game-boy-color', 'nintendo-ds'],
    nextPhase: 'Configuracoes de input e preparacao para core Game Boy/Game Boy Color',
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
