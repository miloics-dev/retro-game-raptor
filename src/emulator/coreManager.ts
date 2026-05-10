import type {
  CoreFeatureSupport,
  CoreLifecycle,
  CoreLifecycleState,
  EmulatorCore,
  EmulatorCoreStatus,
  InputState,
  RomLibraryItem,
  SupportedPlatform,
} from '../types/emulator';

const unavailableFeatureSupport: CoreFeatureSupport = {
  romLoading: false,
  execution: false,
  audio: false,
  saveRam: false,
  saveStates: false,
  gamepadInput: false,
};

export interface CoreLoadRequest {
  platform: SupportedPlatform;
}

export function getInitialCoreStatus(lifecycleState: CoreLifecycleState = 'unavailable'): EmulatorCoreStatus {
  return {
    loaded: false,
    phase: 'Fase 3 - Input, Tela e Preparacao de Core',
    emulation: 'not-implemented',
    message: 'Core ainda nao carregado. Emulacao real fica para fase futura.',
    coreLoadedLabel: 'Nenhum',
    plannedPlatforms: ['game-boy', 'game-boy-color', 'nintendo-ds'],
    nextPhase: 'Integracao experimental de core Game Boy/Game Boy Color',
    lifecycleState,
    featureSupport: unavailableFeatureSupport,
  };
}

export function createUnavailableCore(platform: SupportedPlatform = 'game-boy'): EmulatorCore {
  return {
    id: 'phase-3-unavailable-core',
    name: 'Phase 3 unavailable core stub',
    platform,
    lifecycleState: 'unavailable',
    featureSupport: unavailableFeatureSupport,
  };
}

export function createCoreLifecycleStub(): CoreLifecycle {
  return {
    loadCore,
    unloadCore,
    loadRom,
    start,
    pause,
    resume,
    stop,
    reset,
    sendInput,
    getStatus,
  };
}

export async function loadCore(_request?: CoreLoadRequest): Promise<EmulatorCoreStatus> {
  return getStubStatus('loading', 'loadCore() chamado, mas nenhum core de emulacao existe na Fase 3.');
}

export async function unloadCore(): Promise<EmulatorCoreStatus> {
  return getStubStatus('stopped', 'unloadCore() chamado. Nenhum core real estava carregado.');
}

export async function loadRom(_rom?: RomLibraryItem): Promise<EmulatorCoreStatus> {
  return getStubStatus('unavailable', 'loadRom() e apenas um stub. A ROM nao foi carregada nem executada.');
}

export async function start(): Promise<EmulatorCoreStatus> {
  return getStubStatus('unavailable', 'start() indisponivel. Execucao de ROM fica para fase futura.');
}

export async function pause(): Promise<EmulatorCoreStatus> {
  return getStubStatus('paused', 'pause() e um stub sem core real.');
}

export async function resume(): Promise<EmulatorCoreStatus> {
  return getStubStatus('unavailable', 'resume() e um stub sem core real.');
}

export async function stop(): Promise<EmulatorCoreStatus> {
  return getStubStatus('stopped', 'stop() e um stub sem core real.');
}

export async function reset(): Promise<EmulatorCoreStatus> {
  return getStubStatus('stopped', 'reset() e um stub sem CPU, PPU, APU ou memoria.');
}

export async function sendInput(_input: InputState): Promise<EmulatorCoreStatus> {
  return getStubStatus('unavailable', 'sendInput() recebeu estado de input, mas ainda nao ha core conectado.');
}

export function getStatus(): EmulatorCoreStatus {
  return getInitialCoreStatus();
}

function getStubStatus(lifecycleState: CoreLifecycleState, message: string): EmulatorCoreStatus {
  return {
    ...getInitialCoreStatus(lifecycleState),
    message,
  };
}
