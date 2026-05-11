declare module 'wasmboy' {
  export interface WasmBoyConfig {
    headless?: boolean;
    useGbcWhenOptional?: boolean;
    isAudioEnabled?: boolean;
    frameSkip?: number;
    gameboyFrameRate?: number;
    disablePauseOnHidden?: boolean;
    enableBootROMIfAvailable?: boolean;
    isGbcEnabled?: boolean;
    isGbcColorizationEnabled?: boolean;
    updateGraphicsCallback?: (() => void) | false;
    updateAudioCallback?: (() => void) | false;
    onReady?: () => void;
    onPlay?: () => void;
    onPause?: () => void;
    onLoadedAndStarted?: () => void;
  }

  export interface WasmBoyJoypadState {
    UP?: boolean;
    RIGHT?: boolean;
    DOWN?: boolean;
    LEFT?: boolean;
    A?: boolean;
    B?: boolean;
    SELECT?: boolean;
    START?: boolean;
  }

  export const WasmBoy: {
    config: (options?: WasmBoyConfig, canvasElement?: HTMLCanvasElement) => Promise<void>;
    setCanvas: (canvasElement: HTMLCanvasElement) => void;
    loadROM: (rom: Uint8Array | File | string) => Promise<void>;
    play: () => Promise<void>;
    pause: () => Promise<void>;
    reset: () => Promise<void>;
    isPlaying: () => boolean;
    isPaused: () => boolean;
    isReady: () => boolean;
    isLoadedAndStarted: () => boolean;
    getFPS: () => number;
    setJoypadState: (state: WasmBoyJoypadState) => void;
    disableDefaultJoypad: () => void;
    enableDefaultJoypad: () => void;
    resumeAudioContext: () => Promise<void>;
    getVersion: () => string;
  };
}
