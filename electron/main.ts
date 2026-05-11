import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { copyCoverToAppData, isSupportedCoverExtension, readCoverDataUrl } from '../src/services/coverStorage';
import { inspectFileStatus } from '../src/services/fileStatus';
import {
  createEmptyLibraryState,
  migrateLibraryStorage,
  sanitizeLibraryUpdateValue,
  stripVolatileLibraryState,
} from '../src/services/libraryStorage';
import {
  createTitleFromFileName,
  inferPlatformFromExtension,
  isSupportedRomExtension,
  normalizeRomExtension,
  normalizeTags,
} from '../src/services/romMetadata';
import {
  createDefaultInputMapping,
  createDefaultSettings,
  mergeAppSettings,
  migrateAppSettings,
  serializeAppSettings,
} from '../src/services/settingsStorage';
import type {
  AppSettings,
  AppSettingsUpdate,
  AppBridgeResult,
  AppErrorCode,
  ExecutableRomExtension,
  FullscreenResult,
  LibraryExportResult,
  LibraryImportResult,
  LibraryStorageState,
  OpenRomResult,
  RomBinaryPayload,
  RomExtension,
  RomLibraryItem,
  RomLibraryItemUpdate,
  RomOriginType,
  RomPlatform,
  RomRegion,
  SupportedExecutablePlatform,
} from '../src/types/emulator';

const libraryFileName = 'local-rom-library.json';
const legacyLibraryFileName = 'recent-rom-library.json';
const coverDirectoryName = 'covers';
const settingsFileName = 'app-settings.json';
const maxExecutableRomBytes = 16 * 1024 * 1024;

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

function getDataDirectory(): string {
  return app.getPath('userData');
}

function getLibraryPath(): string {
  return path.join(getDataDirectory(), libraryFileName);
}

function getLegacyLibraryPath(): string {
  return path.join(getDataDirectory(), legacyLibraryFileName);
}

function getCoverDirectory(): string {
  return path.join(getDataDirectory(), coverDirectoryName);
}

function getSettingsPath(): string {
  return path.join(getDataDirectory(), settingsFileName);
}

function getSettings(): LibraryStorageState['settings'] {
  return createDefaultSettings(getDataDirectory(), getLibraryPath(), getCoverDirectory(), getSettingsPath());
}

function createMigrationContext() {
  return {
    createId: () => randomUUID(),
    now: () => new Date().toISOString(),
    settings: getSettings(),
  };
}

async function readJsonFile(filePath: string): Promise<unknown | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    return JSON.parse(raw) as unknown;
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return null;
    }

    throw error;
  }
}

async function readStoredLibraryState(): Promise<{ state: LibraryStorageState; shouldPersist: boolean }> {
  try {
    const currentRaw = await readJsonFile(getLibraryPath());
    if (currentRaw !== null) {
      return {
        state: sanitizeCoverReferences(migrateLibraryStorage(currentRaw, createMigrationContext())),
        shouldPersist: false,
      };
    }

    const legacyRaw = await readJsonFile(getLegacyLibraryPath());
    if (legacyRaw !== null) {
      return {
        state: sanitizeCoverReferences(migrateLibraryStorage(legacyRaw, createMigrationContext())),
        shouldPersist: true,
      };
    }

    return {
      state: createEmptyLibraryState(getSettings(), new Date().toISOString()),
      shouldPersist: true,
    };
  } catch (error) {
    console.error('Failed to load local ROM library.', error);
    throw new LibraryStorageError('LOAD_LIBRARY_FAILED', 'Falha ao carregar biblioteca local.');
  }
}

async function saveLibraryState(state: LibraryStorageState): Promise<void> {
  try {
    await mkdir(path.dirname(getLibraryPath()), { recursive: true });
    await writeFile(getLibraryPath(), `${JSON.stringify(stripVolatileLibraryState(state), null, 2)}\n`, 'utf-8');
  } catch (error) {
    console.error('Failed to save local ROM library.', error);
    throw new LibraryStorageError('SAVE_LIBRARY_FAILED', 'Falha ao salvar biblioteca local.');
  }
}

async function readAppSettings(): Promise<AppSettings> {
  try {
    const raw = await readJsonFile(getSettingsPath());
    return migrateAppSettings(raw, getSettings());
  } catch (error) {
    console.error('Failed to load app settings.', error);
    throw new LibraryStorageError('LOAD_LIBRARY_FAILED', 'Falha ao carregar configuracoes do app.');
  }
}

async function saveAppSettings(settings: AppSettings): Promise<void> {
  try {
    await mkdir(path.dirname(getSettingsPath()), { recursive: true });
    await writeFile(getSettingsPath(), `${JSON.stringify(serializeAppSettings(settings), null, 2)}\n`, 'utf-8');
  } catch (error) {
    console.error('Failed to save app settings.', error);
    throw new LibraryStorageError('SAVE_LIBRARY_FAILED', 'Falha ao salvar configuracoes do app.');
  }
}

async function refreshItemStatus(item: RomLibraryItem): Promise<RomLibraryItem> {
  const inspection = await inspectFileStatus(item.path, item.missingSince);

  return {
    ...item,
    sizeMb: inspection.sizeMb ?? item.sizeMb,
    fileStatus: inspection.fileStatus,
    lastFileCheckAt: inspection.lastFileCheckAt,
    missingSince: inspection.missingSince,
  };
}

async function hydrateCovers(state: LibraryStorageState): Promise<LibraryStorageState> {
  const items = await Promise.all(
    state.items.map(async (item) => ({
      ...item,
      cover: item.cover && isPathInside(item.cover.storedPath, getCoverDirectory()) ? await readCoverDataUrl(item.cover) : undefined,
    })),
  );

  return {
    ...state,
    items,
    settings: getSettings(),
  };
}

async function loadLibraryState(options: { refreshFileStatus: boolean; persistAfterLoad: boolean }): Promise<LibraryStorageState> {
  const stored = await readStoredLibraryState();
  const items = options.refreshFileStatus ? await Promise.all(stored.state.items.map(refreshItemStatus)) : stored.state.items;
  const state: LibraryStorageState = {
    ...stored.state,
    items,
    settings: getSettings(),
    updatedAt: new Date().toISOString(),
  };

  if (stored.shouldPersist || options.persistAfterLoad) {
    await saveLibraryState(state);
  }

  return hydrateCovers(state);
}

function hasDuplicatePath(library: RomLibraryItem[], filePath: string, ignoreId?: string): boolean {
  const normalized = filePath.toLocaleLowerCase();
  return library.some((item) => item.id !== ignoreId && item.path.toLocaleLowerCase() === normalized);
}

async function createRomItemFromPath(filePath: string): Promise<RomLibraryItem | null> {
  const extension = normalizeRomExtension(path.extname(filePath));
  if (!isSupportedRomExtension(extension)) {
    return null;
  }

  const fileStats = await stat(filePath);
  const name = path.basename(filePath);
  const now = new Date().toISOString();
  const inferredPlatform = inferPlatformFromExtension(extension);

  return {
    id: randomUUID(),
    name,
    path: filePath,
    extension,
    sizeMb: Number((fileStats.size / 1024 / 1024).toFixed(2)),
    addedAt: now,
    inferredPlatform,
    title: createTitleFromFileName(name),
    platform: inferredPlatform,
    platformSource: 'extension',
    notes: '',
    tags: [],
    favorite: false,
    region: 'unknown',
    originType: 'unknown',
    lastMetadataUpdateAt: now,
    fileStatus: 'found',
    lastFileCheckAt: now,
  };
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

  try {
    const selectedPath = selection.filePaths[0];
    const item = await createRomItemFromPath(selectedPath);

    if (!item) {
      return fail('UNSUPPORTED_FILE', 'Arquivo nao suportado. Use .gb, .gbc ou .nds.');
    }

    const state = await loadLibraryState({ refreshFileStatus: true, persistAfterLoad: false });
    if (hasDuplicatePath(state.items, selectedPath)) {
      return fail('DUPLICATE_ROM', 'Este caminho ja esta registrado na biblioteca local.');
    }

    const nextState: LibraryStorageState = {
      ...state,
      items: [item, ...state.items],
      updatedAt: new Date().toISOString(),
    };

    await saveLibraryState(nextState);
    return ok({ item, state: await hydrateCovers(nextState) });
  } catch (error) {
    if (error instanceof LibraryStorageError) {
      return fail(error.code, error.message);
    }

    console.error('Failed to read ROM metadata.', error);
    return fail('METADATA_READ_FAILED', 'Falha ao ler metadados do arquivo selecionado.');
  }
}

async function loadLibrary(): Promise<AppBridgeResult<LibraryStorageState>> {
  try {
    return ok(await loadLibraryState({ refreshFileStatus: true, persistAfterLoad: true }));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao carregar biblioteca local.';
    return fail('LOAD_LIBRARY_FAILED', message);
  }
}

async function loadSettings(): Promise<AppBridgeResult<AppSettings>> {
  try {
    return ok(await readAppSettings());
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao carregar configuracoes do app.';
    return fail('LOAD_SETTINGS_FAILED', message);
  }
}

async function updateSettings(_event: Electron.IpcMainInvokeEvent, updates: AppSettingsUpdate): Promise<AppBridgeResult<AppSettings>> {
  try {
    const current = await readAppSettings();
    const nextSettings = mergeAppSettings(current, sanitizeSettingsUpdate(updates));
    await saveAppSettings(nextSettings);
    return ok(nextSettings);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao salvar configuracoes do app.';
    return fail('SAVE_SETTINGS_FAILED', message);
  }
}

async function resetInputMapping(): Promise<AppBridgeResult<AppSettings>> {
  try {
    const current = await readAppSettings();
    const nextSettings = mergeAppSettings(current, { inputMapping: createDefaultInputMapping() });
    await saveAppSettings(nextSettings);
    return ok(nextSettings);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao restaurar controles padrao.';
    return fail('SAVE_SETTINGS_FAILED', message);
  }
}

async function applyFullscreenState(
  event: Electron.IpcMainInvokeEvent,
  enabled: boolean,
): Promise<AppBridgeResult<FullscreenResult>> {
  try {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) {
      return fail('FULLSCREEN_FAILED', 'Janela principal indisponivel.');
    }

    window.setFullScreen(enabled);
    const current = await readAppSettings();
    const now = new Date().toISOString();
    const nextSettings = mergeAppSettings(current, {
      fullscreen: {
        isFullscreen: enabled,
        preferredFullscreen: enabled,
        lastChangedAt: now,
      },
    });
    await saveAppSettings(nextSettings);

    return ok({ fullscreen: nextSettings.fullscreen, settings: nextSettings });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao alternar tela cheia.';
    return fail('FULLSCREEN_FAILED', message);
  }
}

async function toggleFullscreen(event: Electron.IpcMainInvokeEvent): Promise<AppBridgeResult<FullscreenResult>> {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (!window) {
    return fail('FULLSCREEN_FAILED', 'Janela principal indisponivel.');
  }

  return applyFullscreenState(event, !window.isFullScreen());
}

async function updateRom(id: string, updates: RomLibraryItemUpdate): Promise<AppBridgeResult<LibraryStorageState>> {
  if (!isValidId(id)) {
    return fail('UPDATE_LIBRARY_ITEM_FAILED', 'ID da ROM invalido.');
  }

  try {
    const state = await loadLibraryState({ refreshFileStatus: false, persistAfterLoad: false });
    const safeUpdates = sanitizeRomUpdates(updates);
    let found = false;
    const now = new Date().toISOString();
    const items = state.items.map((item) => {
      if (item.id !== id) {
        return item;
      }

      found = true;
      const nextPlatform = safeUpdates.platform ?? item.platform;
      return {
        ...item,
        title: safeUpdates.title !== undefined ? sanitizeLibraryUpdateValue(safeUpdates.title, item.name) : item.title,
        platform: nextPlatform,
        platformSource: safeUpdates.platform !== undefined ? 'manual' : item.platformSource,
        notes: safeUpdates.notes !== undefined ? safeUpdates.notes.slice(0, 2000) : item.notes,
        tags: safeUpdates.tags !== undefined ? normalizeTags(safeUpdates.tags) : item.tags,
        favorite: safeUpdates.favorite ?? item.favorite,
        region: safeUpdates.region ?? item.region,
        originType: safeUpdates.originType ?? item.originType,
        lastMetadataUpdateAt: now,
      };
    });

    if (!found) {
      return fail('UPDATE_LIBRARY_ITEM_FAILED', 'ROM nao encontrada na biblioteca.');
    }

    const nextState: LibraryStorageState = { ...state, items, updatedAt: now };
    await saveLibraryState(nextState);
    return ok(await hydrateCovers(nextState));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao atualizar metadados.';
    return fail('UPDATE_LIBRARY_ITEM_FAILED', message);
  }
}

async function removeRom(id: string): Promise<AppBridgeResult<LibraryStorageState>> {
  if (!isValidId(id)) {
    return fail('REMOVE_LIBRARY_ITEM_FAILED', 'ID da ROM invalido.');
  }

  try {
    const state = await loadLibraryState({ refreshFileStatus: false, persistAfterLoad: false });
    const nextState: LibraryStorageState = {
      ...state,
      items: state.items.filter((item) => item.id !== id),
      updatedAt: new Date().toISOString(),
    };

    await saveLibraryState(nextState);
    return ok(await hydrateCovers(nextState));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao remover ROM da biblioteca.';
    return fail('REMOVE_LIBRARY_ITEM_FAILED', message);
  }
}

async function refreshLibrary(): Promise<AppBridgeResult<LibraryStorageState>> {
  try {
    return ok(await loadLibraryState({ refreshFileStatus: true, persistAfterLoad: true }));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao atualizar status dos arquivos.';
    return fail('FILE_STATUS_REFRESH_FAILED', message);
  }
}

async function readRomBinary(id: string): Promise<AppBridgeResult<RomBinaryPayload>> {
  if (!isValidId(id)) {
    return fail('ROM_BINARY_READ_FAILED', 'ID da ROM invalido.');
  }

  try {
    const state = await loadLibraryState({ refreshFileStatus: true, persistAfterLoad: true });
    const item = state.items.find((candidate) => candidate.id === id);

    if (!item) {
      return fail('ROM_BINARY_READ_FAILED', 'ROM nao encontrada na biblioteca.');
    }

    const extension = normalizeRomExtension(path.extname(item.path));
    if (!isExecutableRomExtension(extension)) {
      const message =
        extension === '.nds'
          ? 'Core de Nintendo DS ainda nao implementado.'
          : 'Arquivo nao suportado para execucao nesta fase. Use .gb ou .gbc.';
      return fail('ROM_EXECUTION_UNSUPPORTED', message);
    }

    if (item.fileStatus === 'missing') {
      return fail('ROM_FILE_MISSING', 'Arquivo ausente ou movido. Localize a ROM novamente antes de executar.');
    }

    const fileStats = await stat(item.path);
    if (fileStats.size > maxExecutableRomBytes) {
      return fail('ROM_BINARY_READ_FAILED', 'Arquivo maior que o limite esperado para Game Boy/Game Boy Color.');
    }

    const bytes = await readFile(item.path);
    const platform = executablePlatformFromExtension(extension);

    return ok({
      id: item.id,
      name: item.name,
      path: item.path,
      extension,
      platform,
      sizeMb: Number((fileStats.size / 1024 / 1024).toFixed(2)),
      byteLength: bytes.byteLength,
      bytes: Array.from(bytes),
    });
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return fail('ROM_FILE_MISSING', 'Arquivo ausente ou movido. Localize a ROM novamente antes de executar.');
    }

    console.error('Failed to read ROM binary payload.', error);
    return fail('ROM_BINARY_READ_FAILED', 'Falha ao ler bytes da ROM local.');
  }
}

async function selectCover(id: string): Promise<AppBridgeResult<LibraryStorageState>> {
  if (!isValidId(id)) {
    return fail('COVER_SAVE_FAILED', 'ID da ROM invalido.');
  }

  let state: LibraryStorageState;
  try {
    state = await loadLibraryState({ refreshFileStatus: false, persistAfterLoad: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao carregar biblioteca local.';
    return fail('LOAD_LIBRARY_FAILED', message);
  }

  const targetItem = state.items.find((item) => item.id === id);

  if (!targetItem) {
    return fail('COVER_SAVE_FAILED', 'ROM nao encontrada para aplicar capa.');
  }

  const selection = await dialog.showOpenDialog({
    title: 'Selecionar capa local',
    properties: ['openFile'],
    filters: [{ name: 'Imagens suportadas (.png, .jpg, .jpeg, .webp)', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
  });

  if (selection.canceled || selection.filePaths.length === 0) {
    return fail('SELECTION_CANCELLED', 'Selecao cancelada.');
  }

  const sourcePath = selection.filePaths[0];
  if (!isSupportedCoverExtension(path.extname(sourcePath))) {
    return fail('UNSUPPORTED_COVER_FILE', 'Formato de capa nao suportado. Use .png, .jpg, .jpeg ou .webp.');
  }

  try {
    const cover = await copyCoverToAppData(sourcePath, getCoverDirectory(), targetItem.id);
    const now = new Date().toISOString();
    const items = state.items.map((item) => {
      if (item.id !== id) {
        return item;
      }

      return {
        ...item,
        cover,
        lastMetadataUpdateAt: now,
      };
    });

    const nextState: LibraryStorageState = { ...state, items, updatedAt: now };
    await saveLibraryState(nextState);
    return ok(await hydrateCovers(nextState));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao salvar capa local.';
    return fail('COVER_SAVE_FAILED', message);
  }
}

async function relinkRom(id: string): Promise<AppBridgeResult<LibraryStorageState>> {
  if (!isValidId(id)) {
    return fail('RELINK_ROM_FAILED', 'ID da ROM invalido.');
  }

  const selection = await dialog.showOpenDialog({
    title: 'Localizar ROM novamente',
    properties: ['openFile'],
    filters: [
      { name: 'ROMs suportadas (.gb, .gbc, .nds)', extensions: ['gb', 'gbc', 'nds'] },
      { name: 'Todos os arquivos', extensions: ['*'] },
    ],
  });

  if (selection.canceled || selection.filePaths.length === 0) {
    return fail('SELECTION_CANCELLED', 'Selecao cancelada.');
  }

  try {
    const selectedPath = selection.filePaths[0];
    const extension = normalizeRomExtension(path.extname(selectedPath));
    if (!isSupportedRomExtension(extension)) {
      return fail('UNSUPPORTED_FILE', 'Arquivo nao suportado. Use .gb, .gbc ou .nds.');
    }

    const state = await loadLibraryState({ refreshFileStatus: false, persistAfterLoad: false });
    if (hasDuplicatePath(state.items, selectedPath, id)) {
      return fail('DUPLICATE_ROM', 'Este caminho ja esta registrado em outra ROM da biblioteca.');
    }

    const nextState = await relinkStateItem(state, id, selectedPath, extension);
    await saveLibraryState(nextState);
    return ok(await hydrateCovers(nextState));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao localizar arquivo novamente.';
    return fail('RELINK_ROM_FAILED', message);
  }
}

async function relinkStateItem(
  state: LibraryStorageState,
  id: string,
  selectedPath: string,
  extension: RomExtension,
): Promise<LibraryStorageState> {
  const fileStats = await stat(selectedPath);
  const now = new Date().toISOString();
  const name = path.basename(selectedPath);
  const inferredPlatform = inferPlatformFromExtension(extension);
  let found = false;

  const items = state.items.map((item) => {
    if (item.id !== id) {
      return item;
    }

    found = true;
    return {
      ...item,
      name,
      path: selectedPath,
      extension,
      sizeMb: Number((fileStats.size / 1024 / 1024).toFixed(2)),
      inferredPlatform,
      platform: item.platformSource === 'manual' ? item.platform : inferredPlatform,
      fileStatus: 'found' as const,
      lastFileCheckAt: now,
      missingSince: undefined,
      lastMetadataUpdateAt: now,
    };
  });

  if (!found) {
    throw new Error('ROM nao encontrada na biblioteca.');
  }

  return { ...state, items, updatedAt: now };
}

async function exportLibrary(): Promise<AppBridgeResult<LibraryExportResult>> {
  const selection = await dialog.showSaveDialog({
    title: 'Exportar biblioteca',
    defaultPath: 'retro-game-raptor-library.json',
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });

  if (selection.canceled || !selection.filePath) {
    return fail('SELECTION_CANCELLED', 'Exportacao cancelada.');
  }

  try {
    const state = await loadLibraryState({ refreshFileStatus: true, persistAfterLoad: true });
    await writeFile(selection.filePath, `${JSON.stringify(stripVolatileLibraryState(state), null, 2)}\n`, 'utf-8');
    return ok({ filePath: selection.filePath });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao exportar biblioteca.';
    return fail('EXPORT_LIBRARY_FAILED', message);
  }
}

async function importLibrary(): Promise<AppBridgeResult<LibraryImportResult>> {
  const selection = await dialog.showOpenDialog({
    title: 'Importar biblioteca JSON',
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });

  if (selection.canceled || selection.filePaths.length === 0) {
    return fail('SELECTION_CANCELLED', 'Importacao cancelada.');
  }

  try {
    const raw = await readFile(selection.filePaths[0], 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    const importedState = sanitizeCoverReferences(migrateLibraryStorage(parsed, createMigrationContext()));

    if (!Array.isArray(importedState.items)) {
      return fail('INVALID_LIBRARY_FILE', 'Arquivo de biblioteca invalido.');
    }

    const currentState = await loadLibraryState({ refreshFileStatus: true, persistAfterLoad: false });
    const existingPaths = new Set(currentState.items.map((item) => item.path.toLocaleLowerCase()));
    const existingIds = new Set(currentState.items.map((item) => item.id));
    let skippedDuplicateCount = 0;

    const importedItems = importedState.items
      .filter((item) => {
        const duplicated = existingPaths.has(item.path.toLocaleLowerCase());
        if (duplicated) {
          skippedDuplicateCount += 1;
        }
        return !duplicated;
      })
      .map((item) => {
        const id = existingIds.has(item.id) ? randomUUID() : item.id;
        existingIds.add(id);
        return {
          ...item,
          id,
        };
      });

    const nextState: LibraryStorageState = {
      ...currentState,
      items: [...importedItems, ...currentState.items],
      updatedAt: new Date().toISOString(),
    };

    await saveLibraryState(nextState);
    return ok({
      state: await hydrateCovers(nextState),
      importedCount: importedItems.length,
      skippedDuplicateCount,
    });
  } catch (error) {
    const message = error instanceof SyntaxError ? 'Arquivo JSON invalido.' : error instanceof Error ? error.message : 'Falha ao importar biblioteca.';
    return fail('IMPORT_LIBRARY_FAILED', message);
  }
}

function createMainWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1040,
    minHeight: 700,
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
  ipcMain.handle('rom:read-binary', (_event, id: string) => readRomBinary(id));
  ipcMain.handle('library:load', loadLibrary);
  ipcMain.handle('library:update-rom', (_event, id: string, updates: RomLibraryItemUpdate) => updateRom(id, updates));
  ipcMain.handle('library:remove-rom', (_event, id: string) => removeRom(id));
  ipcMain.handle('library:refresh', refreshLibrary);
  ipcMain.handle('library:select-cover', (_event, id: string) => selectCover(id));
  ipcMain.handle('library:relink-rom', (_event, id: string) => relinkRom(id));
  ipcMain.handle('library:export', exportLibrary);
  ipcMain.handle('library:import', importLibrary);
  ipcMain.handle('settings:load', loadSettings);
  ipcMain.handle('settings:update', updateSettings);
  ipcMain.handle('settings:reset-input', resetInputMapping);
  ipcMain.handle('window:toggle-fullscreen', toggleFullscreen);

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

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error !== null && typeof error === 'object' && 'code' in error;
}

function sanitizeCoverReferences(state: LibraryStorageState): LibraryStorageState {
  return {
    ...state,
    items: state.items.map((item) => ({
      ...item,
      cover: item.cover && isPathInside(item.cover.storedPath, getCoverDirectory()) ? item.cover : undefined,
    })),
  };
}

function isPathInside(targetPath: string, parentPath: string): boolean {
  const relative = path.relative(path.resolve(parentPath), path.resolve(targetPath));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.length > 0 && id.length <= 160;
}

function sanitizeRomUpdates(updates: unknown): RomLibraryItemUpdate {
  const safeUpdates: RomLibraryItemUpdate = {};
  if (updates === null || typeof updates !== 'object') {
    return safeUpdates;
  }

  const candidate = updates as Record<string, unknown>;

  if (typeof candidate.title === 'string') {
    safeUpdates.title = candidate.title;
  }

  if (isRomPlatform(candidate.platform)) {
    safeUpdates.platform = candidate.platform;
  }

  if (typeof candidate.notes === 'string') {
    safeUpdates.notes = candidate.notes;
  }

  if (Array.isArray(candidate.tags)) {
    safeUpdates.tags = candidate.tags.filter((tag): tag is string => typeof tag === 'string');
  }

  if (typeof candidate.favorite === 'boolean') {
    safeUpdates.favorite = candidate.favorite;
  }

  if (isRomRegion(candidate.region)) {
    safeUpdates.region = candidate.region;
  }

  if (isRomOriginType(candidate.originType)) {
    safeUpdates.originType = candidate.originType;
  }

  return safeUpdates;
}

function sanitizeSettingsUpdate(updates: unknown): AppSettingsUpdate {
  if (updates === null || typeof updates !== 'object') {
    return {};
  }

  const candidate = updates as AppSettingsUpdate;
  return candidate;
}

function isRomPlatform(value: unknown): value is RomPlatform {
  return value === 'game-boy' || value === 'game-boy-color' || value === 'nintendo-ds' || value === 'unknown';
}

function isExecutableRomExtension(value: string): value is ExecutableRomExtension {
  return value === '.gb' || value === '.gbc';
}

function executablePlatformFromExtension(extension: ExecutableRomExtension): SupportedExecutablePlatform {
  return extension === '.gb' ? 'game-boy' : 'game-boy-color';
}

function isRomRegion(value: unknown): value is RomRegion {
  return value === 'usa' || value === 'europe' || value === 'japan' || value === 'brazil' || value === 'unknown';
}

function isRomOriginType(value: unknown): value is RomOriginType {
  return value === 'homebrew' || value === 'own-dump' || value === 'unknown';
}
