import type { AppBridge } from './emulator';

declare global {
  interface Window {
    retroGameRaptor?: AppBridge;
  }
}

export {};
