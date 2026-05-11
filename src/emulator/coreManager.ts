import { createWasmBoyAdapter } from './cores/wasmboy/wasmBoyAdapter';
import type {
  AudioSettings,
  CoreFeatureSupport,
  CoreLifecycleState,
  CoreLoadResult,
  EmulatorAdapter,
  EmulatorCore,
  EmulatorCoreStatus,
  EmulatorRuntimeState,
  InputState,
  RomExecutionRequest,
  RomPlatform,
  SupportedExecutablePlatform,
  SupportedPlatform,
} from '../types/emulator';

const phaseLabel = 'Fase 4 - Core experimental GB/GBC';

const availableFeatureSupport: CoreFeatureSupport = {
  romLoading: true,
  execution: true,
  audio: true,
  saveRam: false,
  saveStates: false,
  gamepadInput: false,
};

const unavailableFeatureSupport: CoreFeatureSupport = {
  romLoading: false,
  execution: false,
  audio: false,
  saveRam: false,
  saveStates: false,
  gamepadInput: false,
};

const initialAudio: AudioSettings = {
  enabled: true,
  muted: false,
  volume: 1,
  supported: true,
};

export interface EmulatorCoreManager {
  getStatus: () => EmulatorCoreStatus;
  getRuntimeState: () => EmulatorRuntimeState;
  hasCoreForPlatform: (platform: RomPlatform) => platform is SupportedExecutablePlatform;
  loadRom: (request: RomExecutionRequest) => Promise<CoreLoadResult>;
  play: () => Promise<EmulatorRuntimeState>;
  pause: () => Promise<EmulatorRuntimeState>;
  resume: () => Promise<EmulatorRuntimeState>;
  reset: () => Promise<EmulatorRuntimeState>;
  stop: () => Promise<EmulatorRuntimeState>;
  sendInput: (input: InputState) => Promise<EmulatorRuntimeState>;
}

export function createEmulatorCoreManager(adapter: EmulatorAdapter = createWasmBoyAdapter()): EmulatorCoreManager {
  const adapters = new Map<SupportedExecutablePlatform, EmulatorAdapter>();
  for (const platform of adapter.supportedPlatforms) {
    adapters.set(platform, adapter);
  }

  let currentAdapter: EmulatorAdapter | null = null;
  let runtime = createRuntimeState('idle', 'Selecione uma ROM .gb ou .gbc e carregue no player.');

  function setRuntime(nextRuntime: EmulatorRuntimeState): EmulatorRuntimeState {
    runtime = nextRuntime;
    return runtime;
  }

  function getAdapter(platform: RomPlatform): EmulatorAdapter | null {
    return isExecutablePlatform(platform) ? adapters.get(platform) ?? null : null;
  }

  return {
    getStatus: () => statusFromRuntime(runtime),
    getRuntimeState: () => currentAdapter?.getRuntimeState() ?? runtime,
    hasCoreForPlatform: isExecutablePlatform,
    loadRom: async (request) => {
      const nextAdapter = getAdapter(request.binary.platform);
      if (!nextAdapter) {
        const unavailable = createRuntimeState('unavailable', 'Plataforma sem core disponivel nesta fase.');
        setRuntime(unavailable);
        return {
          ok: false,
          status: statusFromRuntime(unavailable),
          runtime: unavailable,
        };
      }

      currentAdapter = nextAdapter;
      setRuntime(createRuntimeState('loading', 'Carregando ROM no core experimental.'));
      const loadedRuntime = await currentAdapter.loadRom(request);
      setRuntime(loadedRuntime);
      return {
        ok: loadedRuntime.lifecycleState !== 'error',
        status: statusFromRuntime(loadedRuntime),
        runtime: loadedRuntime,
      };
    },
    play: async () => setRuntime(currentAdapter ? await currentAdapter.play() : createRuntimeState('unavailable', 'Nenhum core carregado.')),
    pause: async () => setRuntime(currentAdapter ? await currentAdapter.pause() : runtime),
    resume: async () => setRuntime(currentAdapter ? await currentAdapter.resume() : runtime),
    reset: async () => setRuntime(currentAdapter ? await currentAdapter.reset() : runtime),
    stop: async () => setRuntime(currentAdapter ? await currentAdapter.stop() : runtime),
    sendInput: async (input) => setRuntime(currentAdapter ? await currentAdapter.sendInput(input) : runtime),
  };
}

export function getInitialCoreStatus(lifecycleState: CoreLifecycleState = 'idle'): EmulatorCoreStatus {
  return {
    loaded: false,
    phase: phaseLabel,
    emulation: 'experimental',
    message: 'WasmBoy disponivel para Game Boy/Game Boy Color. Nintendo DS segue sem core.',
    coreLoadedLabel: 'Nenhum',
    plannedPlatforms: ['game-boy', 'game-boy-color', 'nintendo-ds'],
    nextPhase: 'Saves, audio refinado, overlay de desempenho e compatibilidade GB/GBC.',
    lifecycleState,
    featureSupport: availableFeatureSupport,
  };
}

export function createUnavailableCore(platform: SupportedPlatform = 'nintendo-ds'): EmulatorCore {
  return {
    id: 'phase-4-unavailable-core',
    name: 'Core indisponivel nesta fase',
    platform,
    lifecycleState: 'unavailable',
    featureSupport: unavailableFeatureSupport,
  };
}

export function statusFromRuntime(runtime: EmulatorRuntimeState): EmulatorCoreStatus {
  const runningLabel = runtime.currentRomTitle ? `WasmBoy - ${runtime.currentRomTitle}` : 'WasmBoy experimental GB/GBC';
  return {
    loaded: runtime.loaded,
    phase: phaseLabel,
    emulation: 'experimental',
    message: runtime.message,
    coreLoadedLabel: runtime.loaded ? runningLabel : 'Nenhum',
    plannedPlatforms: ['game-boy', 'game-boy-color', 'nintendo-ds'],
    nextPhase: 'Saves, audio refinado, overlay de desempenho e compatibilidade GB/GBC.',
    activePlatform: runtime.currentPlatform,
    lifecycleState: runtime.lifecycleState,
    featureSupport: availableFeatureSupport,
  };
}

function createRuntimeState(lifecycleState: CoreLifecycleState, message: string): EmulatorRuntimeState {
  return {
    lifecycleState,
    loaded: false,
    isRunning: false,
    isPaused: false,
    audio: initialAudio,
    message,
  };
}

function isExecutablePlatform(platform: RomPlatform): platform is SupportedExecutablePlatform {
  return platform === 'game-boy' || platform === 'game-boy-color';
}
