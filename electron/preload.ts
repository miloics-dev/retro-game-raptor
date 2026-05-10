import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppBridge,
  AppBridgeResult,
  LibraryExportResult,
  LibraryImportResult,
  LibraryStorageState,
  OpenRomResult,
  RomLibraryItemUpdate,
} from '../src/types/emulator';

const bridge: AppBridge = {
  openRom: () => ipcRenderer.invoke('rom:open') as Promise<AppBridgeResult<OpenRomResult>>,
  loadLibrary: () => ipcRenderer.invoke('library:load') as Promise<AppBridgeResult<LibraryStorageState>>,
  updateRom: (id: string, updates: RomLibraryItemUpdate) =>
    ipcRenderer.invoke('library:update-rom', id, updates) as Promise<AppBridgeResult<LibraryStorageState>>,
  removeRom: (id: string) => ipcRenderer.invoke('library:remove-rom', id) as Promise<AppBridgeResult<LibraryStorageState>>,
  refreshLibrary: () => ipcRenderer.invoke('library:refresh') as Promise<AppBridgeResult<LibraryStorageState>>,
  selectCover: (id: string) => ipcRenderer.invoke('library:select-cover', id) as Promise<AppBridgeResult<LibraryStorageState>>,
  relinkRom: (id: string) => ipcRenderer.invoke('library:relink-rom', id) as Promise<AppBridgeResult<LibraryStorageState>>,
  exportLibrary: () => ipcRenderer.invoke('library:export') as Promise<AppBridgeResult<LibraryExportResult>>,
  importLibrary: () => ipcRenderer.invoke('library:import') as Promise<AppBridgeResult<LibraryImportResult>>,
};

contextBridge.exposeInMainWorld('retroGameRaptor', bridge);
