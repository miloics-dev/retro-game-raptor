import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  inferPlatformFromExtension,
  isSupportedRomExtension,
  normalizeRomExtension,
} from '../src/emulator/romLoader';
import type {
  AppBridgeResult,
  AppErrorCode,
  OpenRomResult,
  RomMetadata,
} from '../src/types/emulator';

const libraryFileName = 'recent-rom-library.json';

class LibraryStorageError extends Error {
  constructor(
    readonly code: Extract<AppErrorCode, 'LOAD_LIBRARY_FAILED' | 'SAVE_LIBRARY_FAILED'>,
    message: string,
  ) {
    super(message);
  }
}

function ok<T>(data: T): AppBridgeResult<T> {
  return { ok: true, data };
}

function fail<T>(code: AppErrorCode, message: string): AppBridgeResult<T> {
  return { ok: false, error: { code, message } };
}

function getLibraryPath(): string {
  return path.join(app.getPath('userData'), libraryFileName);
}

function isRomMetadata(value: unknown): value is RomMetadata {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    typeof item.name === 'string' &&
    typeof item.path === 'string' &&
    typeof item.extension === 'string' &&
    typeof item.sizeMb === 'number' &&
    typeof item.addedAt === 'string' &&
    typeof item.platform === 'string'
  );
}

async function readLibrary(): Promise<RomMetadata[]> {
  try {
    const filePath = getLibraryPath();
    const raw = await readFile(filePath, 'utf-8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') {
        return '[]';
      }

      throw error;
    });

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Recent library JSON is not an array.');
    }

    return parsed.filter(isRomMetadata);
  } catch (error) {
    console.error('Failed to load recent ROM library.', error);
    throw new LibraryStorageError('LOAD_LIBRARY_FAILED', 'Falha ao carregar biblioteca recente.');
  }
}

async function saveLibrary(library: RomMetadata[]): Promise<void> {
  try {
    const filePath = getLibraryPath();
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, `${JSON.stringify(library, null, 2)}\n`, 'utf-8');
  } catch (error) {
    console.error('Failed to save recent ROM library.', error);
    throw new LibraryStorageError('SAVE_LIBRARY_FAILED', 'Falha ao salvar biblioteca recente.');
  }
}

function hasDuplicatePath(library: RomMetadata[], filePath: string): boolean {
  const normalized = filePath.toLocaleLowerCase();
  return library.some((item) => item.path.toLocaleLowerCase() === normalized);
}

async function openRom(): Promise<AppBridgeResult<OpenRomResult>> {
  const selection = await dialog.showOpenDialog({
    title: 'Abrir ROM',
    properties: ['openFile'],
    filters: [
      { name: 'ROMs suportadas (.gb, .gbc, .nds)', extensions: ['gb', 'gbc', 'nds'] },
      { name: 'Todos os arquivos', extensions: ['*'] },
    ],
  });

  if (selection.canceled || selection.filePaths.length === 0) {
    return fail('SELECTION_CANCELLED', 'Selecao cancelada.');
  }

  const selectedPath = selection.filePaths[0];
  const extension = normalizeRomExtension(path.extname(selectedPath));

  if (!isSupportedRomExtension(extension)) {
    return fail('UNSUPPORTED_FILE', 'Arquivo nao suportado. Use .gb, .gbc ou .nds.');
  }

  try {
    const library = await readLibrary();

    if (hasDuplicatePath(library, selectedPath)) {
      return fail('DUPLICATE_ROM', 'Este caminho ja esta registrado na biblioteca recente.');
    }

    const fileStats = await stat(selectedPath);
    const rom: RomMetadata = {
      name: path.basename(selectedPath),
      path: selectedPath,
      extension,
      sizeMb: Number((fileStats.size / 1024 / 1024).toFixed(2)),
      addedAt: new Date().toISOString(),
      platform: inferPlatformFromExtension(extension),
    };

    const nextLibrary = [rom, ...library].slice(0, 25);
    await saveLibrary(nextLibrary);

    return ok({ rom, library: nextLibrary });
  } catch (error) {
    if (error instanceof LibraryStorageError) {
      return fail(error.code, error.message);
    }

    console.error('Failed to read ROM metadata.', error);
    return fail('METADATA_READ_FAILED', 'Falha ao ler metadados do arquivo selecionado.');
  }
}

async function loadRecentLibrary(): Promise<AppBridgeResult<RomMetadata[]>> {
  try {
    return ok(await readLibrary());
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao carregar biblioteca recente.';
    return fail('LOAD_LIBRARY_FAILED', message);
  }
}

async function removeRom(filePath: string): Promise<AppBridgeResult<RomMetadata[]>> {
  try {
    const library = await readLibrary();
    const normalized = filePath.toLocaleLowerCase();
    const nextLibrary = library.filter((item) => item.path.toLocaleLowerCase() !== normalized);
    await saveLibrary(nextLibrary);
    return ok(nextLibrary);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao salvar biblioteca recente.';
    const code = error instanceof LibraryStorageError ? error.code : 'SAVE_LIBRARY_FAILED';
    return fail(code, message);
  }
}

function createMainWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 960,
    minHeight: 640,
    title: 'RetroGameRaptor',
    backgroundColor: '#05070A',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

app.whenReady().then(() => {
  ipcMain.handle('rom:open', openRom);
  ipcMain.handle('library:load', loadRecentLibrary);
  ipcMain.handle('library:remove', (_event, filePath: string) => removeRom(filePath));

  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
