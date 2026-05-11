import { WasmBoy } from 'wasmboy';
import { getDisplayTitle } from '../../../services/romMetadata';
import type {
  AudioSettings,
  EmulatorAdapter,
  EmulatorError,
  EmulatorRuntimeState,
  InputState,
  RomExecutionRequest,
  SupportedExecutablePlatform,
} from '../../../types/emulator';

const supportedPlatforms: SupportedExecutablePlatform[] = ['game-boy', 'game-boy-color'];

const defaultAudio: AudioSettings = {
  enabled: true,
  muted: false,
  volume: 1,
  supported: true,
};

export function createWasmBoyAdapter(): EmulatorAdapter {
  return new WasmBoyAdapter();
}

class WasmBoyAdapter implements EmulatorAdapter {
  readonly id = 'wasmboy-experimental';
  readonly name = 'WasmBoy experimental GB/GBC';
  readonly supportedPlatforms = supportedPlatforms;

  private runtime: EmulatorRuntimeState = createRuntimeState('idle', 'WasmBoy aguardando ROM local.');
  private canvas: HTMLCanvasElement | null = null;
  private audio: AudioSettings = defaultAudio;

  async initialize(canvas: HTMLCanvasElement, audio: AudioSettings): Promise<EmulatorRuntimeState> {
    this.canvas = canvas;
    this.audio = normalizeAudio(audio);
    this.runtime = createRuntimeState('loading', 'Inicializando core experimental WasmBoy.', {
      audio: this.audio,
      currentRomId: this.runtime.currentRomId,
      currentRomTitle: this.runtime.currentRomTitle,
      currentPlatform: this.runtime.currentPlatform,
    });

    try {
      await WasmBoy.config(
        {
          headless: false,
          useGbcWhenOptional: true,
          isAudioEnabled: this.audio.enabled && !this.audio.muted,
          frameSkip: 0,
          gameboyFrameRate: 60,
          disablePauseOnHidden: true,
          enableBootROMIfAvailable: false,
          isGbcEnabled: true,
          isGbcColorizationEnabled: true,
        },
        canvas,
      );
      WasmBoy.setCanvas(canvas);
      WasmBoy.disableDefaultJoypad();

      this.runtime = createRuntimeState('ready', 'Core WasmBoy inicializado.', {
        loaded: this.runtime.loaded,
        audio: this.audio,
        currentRomId: this.runtime.currentRomId,
        currentRomTitle: this.runtime.currentRomTitle,
        currentPlatform: this.runtime.currentPlatform,
      });
      return this.runtime;
    } catch (error) {
      return this.fail('CORE_INIT_FAILED', 'Falha ao inicializar o core WasmBoy.', error);
    }
  }

  async loadRom(request: RomExecutionRequest): Promise<EmulatorRuntimeState> {
    const initialized = await this.initialize(request.canvas, request.audio);
    if (initialized.lifecycleState === 'error') {
      return initialized;
    }

    if (!this.supportedPlatforms.includes(request.binary.platform)) {
      return this.fail('ROM_UNSUPPORTED', 'Plataforma sem core disponivel nesta fase.');
    }

    try {
      const romBytes = Uint8Array.from(request.binary.bytes);
      await WasmBoy.loadROM(romBytes);
      WasmBoy.disableDefaultJoypad();

      this.runtime = createRuntimeState('ready', 'ROM carregada no core experimental. Pressione Play para iniciar.', {
        loaded: true,
        audio: this.audio,
        currentRomId: request.rom.id,
        currentRomTitle: getDisplayTitle(request.rom),
        currentPlatform: request.binary.platform,
      });
      return this.runtime;
    } catch (error) {
      return this.fail('ROM_LOAD_FAILED', 'Falha ao carregar ROM no core WasmBoy.', error);
    }
  }

  async play(): Promise<EmulatorRuntimeState> {
    if (!this.runtime.loaded) {
      return this.fail('ROM_LOAD_FAILED', 'Carregue uma ROM .gb ou .gbc antes de iniciar.');
    }

    try {
      await this.resumeAudioIfEnabled();
      await WasmBoy.play();
      this.runtime = createRuntimeState('running', 'Core em execucao.', {
        loaded: true,
        audio: this.audio,
        currentRomId: this.runtime.currentRomId,
        currentRomTitle: this.runtime.currentRomTitle,
        currentPlatform: this.runtime.currentPlatform,
        fps: safeGetFps(),
      });
      return this.runtime;
    } catch (error) {
      return this.fail('PLAYBACK_FAILED', 'Falha ao iniciar execucao da ROM.', error);
    }
  }

  async pause(): Promise<EmulatorRuntimeState> {
    if (!this.runtime.loaded) {
      return this.runtime;
    }

    try {
      await WasmBoy.pause();
      this.runtime = createRuntimeState('paused', 'Core pausado.', {
        loaded: true,
        audio: this.audio,
        currentRomId: this.runtime.currentRomId,
        currentRomTitle: this.runtime.currentRomTitle,
        currentPlatform: this.runtime.currentPlatform,
        fps: safeGetFps(),
      });
      return this.runtime;
    } catch (error) {
      return this.fail('PLAYBACK_FAILED', 'Falha ao pausar o core.', error);
    }
  }

  async resume(): Promise<EmulatorRuntimeState> {
    return this.play();
  }

  async reset(): Promise<EmulatorRuntimeState> {
    if (!this.runtime.loaded) {
      return this.runtime;
    }

    try {
      await WasmBoy.reset();
      WasmBoy.disableDefaultJoypad();
      this.runtime = createRuntimeState('ready', 'Core resetado. Pressione Play para retomar.', {
        loaded: true,
        audio: this.audio,
        currentRomId: this.runtime.currentRomId,
        currentRomTitle: this.runtime.currentRomTitle,
        currentPlatform: this.runtime.currentPlatform,
      });
      return this.runtime;
    } catch (error) {
      return this.fail('PLAYBACK_FAILED', 'Falha ao resetar o core.', error);
    }
  }

  async stop(): Promise<EmulatorRuntimeState> {
    try {
      if (this.runtime.loaded) {
        await WasmBoy.pause();
      }
      WasmBoy.setJoypadState({});
      this.runtime = createRuntimeState('stopped', 'Core parado. A ROM nao foi copiada nem salva no projeto.', {
        audio: this.audio,
      });
      return this.runtime;
    } catch (error) {
      return this.fail('PLAYBACK_FAILED', 'Falha ao parar o core.', error);
    }
  }

  async sendInput(input: InputState): Promise<EmulatorRuntimeState> {
    if (!this.runtime.loaded) {
      return this.runtime;
    }

    try {
      WasmBoy.setJoypadState({
        UP: input.buttons.up,
        RIGHT: input.buttons.right,
        DOWN: input.buttons.down,
        LEFT: input.buttons.left,
        A: input.buttons.a,
        B: input.buttons.b,
        SELECT: input.buttons.select,
        START: input.buttons.start,
      });
      return {
        ...this.runtime,
        fps: safeGetFps(),
      };
    } catch (error) {
      return this.fail('INPUT_FAILED', 'Falha ao enviar input ao core.', error);
    }
  }

  getRuntimeState(): EmulatorRuntimeState {
    return {
      ...this.runtime,
      fps: this.runtime.loaded ? safeGetFps() : this.runtime.fps,
      isRunning: safeIsPlaying(),
      isPaused: safeIsPaused(),
    };
  }

  private async resumeAudioIfEnabled(): Promise<void> {
    if (!this.audio.enabled || this.audio.muted) {
      return;
    }

    try {
      await WasmBoy.resumeAudioContext();
      this.audio = {
        ...this.audio,
        supported: true,
        lastError: undefined,
      };
    } catch (error) {
      const technicalMessage = error instanceof Error ? error.message : String(error);
      this.audio = {
        ...this.audio,
        supported: false,
        lastError: 'Audio indisponivel neste ambiente Electron.',
      };
      this.runtime = {
        ...this.runtime,
        audio: this.audio,
        error: {
          code: 'AUDIO_FAILED',
          message: 'Audio indisponivel neste ambiente Electron.',
          technicalMessage,
        },
      };
    }
  }

  private fail(code: EmulatorError['code'], message: string, error?: unknown): EmulatorRuntimeState {
    const technicalMessage = error instanceof Error ? error.message : error ? String(error) : undefined;
    this.runtime = createRuntimeState('error', message, {
      loaded: this.runtime.loaded,
      audio: this.audio,
      currentRomId: this.runtime.currentRomId,
      currentRomTitle: this.runtime.currentRomTitle,
      currentPlatform: this.runtime.currentPlatform,
      error: {
        code,
        message,
        technicalMessage,
      },
    });
    return this.runtime;
  }
}

function createRuntimeState(
  lifecycleState: EmulatorRuntimeState['lifecycleState'],
  message: string,
  overrides: Partial<EmulatorRuntimeState> = {},
): EmulatorRuntimeState {
  const loaded = overrides.loaded ?? false;
  return {
    lifecycleState,
    loaded,
    isRunning: lifecycleState === 'running',
    isPaused: lifecycleState === 'paused',
    audio: overrides.audio ?? defaultAudio,
    message,
    ...overrides,
  };
}

function normalizeAudio(audio: AudioSettings): AudioSettings {
  return {
    ...audio,
    volume: Math.min(1, Math.max(0, audio.volume)),
  };
}

function safeGetFps(): number | undefined {
  try {
    const fps = WasmBoy.getFPS();
    return Number.isFinite(fps) ? Math.round(fps) : undefined;
  } catch {
    return undefined;
  }
}

function safeIsPlaying(): boolean {
  try {
    return WasmBoy.isPlaying();
  } catch {
    return false;
  }
}

function safeIsPaused(): boolean {
  try {
    return WasmBoy.isPaused();
  } catch {
    return false;
  }
}
