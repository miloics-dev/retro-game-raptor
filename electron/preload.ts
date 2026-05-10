import { contextBridge, ipcRenderer } from 'electron';
import type { AppBridge, AppBridgeResult, OpenRomResult, RomMetadata } from '../src/types/emulator';

const bridge: AppBridge = {
  openRom: () => ipcRenderer.invoke('rom:open') as Promise<AppBridgeResult<OpenRomResult>>,
  loadRecentLibrary: () => ipcRenderer.invoke('library:load') as Promise<AppBridgeResult<RomMetadata[]>>,
  removeRom: (filePath: string) =>
    ipcRenderer.invoke('library:remove', filePath) as Promise<AppBridgeResult<RomMetadata[]>>,
};

contextBridge.exposeInMainWorld('retroGameRaptor', bridge);
