import { useCallback, useEffect, useMemo, useState } from 'react';
import { CoreStatusPanel } from '../components/CoreStatusPanel';
import { EmptyState } from '../components/EmptyState';
import { EmulatorPlayer } from '../components/EmulatorPlayer';
import { Header } from '../components/Header';
import { RomDetailsPanel } from '../components/RomDetailsPanel';
import { RomFilters } from '../components/RomFilters';
import { RomLibrary } from '../components/RomLibrary';
import { RomOpenButton } from '../components/RomOpenButton';
import { RomSearchBar } from '../components/RomSearchBar';
import { RomSortSelect } from '../components/RomSortSelect';
import { SettingsPanel } from '../components/SettingsPanel';
import {
  createEmptyInputState,
  findKeyboardConflict,
  formatKeyboardLabel,
  pressVirtualButton,
  releaseVirtualButton,
  resetInputState,
  resolveButtonFromKeyboardCode,
  updateKeyboardBinding,
} from '../emulator/inputManager';
import { getInitialCoreStatus } from '../emulator/coreManager';
import { createEmptyLibraryState } from '../services/libraryStorage';
import { defaultFilterState, filterAndSortLibrary } from '../services/romMetadata';
import { createDefaultSettings, virtualButtonLabels } from '../services/settingsStorage';
import { readGamepadConnectionState } from '../services/gamepadManager';
import type {
  AppBridgeError,
  AppSettings,
  AppSettingsUpdate,
  GamepadConnectionState,
  EmulatorCoreStatus,
  InputState,
  LibraryStorageState,
  RomFilterState,
  RomLibraryItem,
  RomLibraryItemUpdate,
  VirtualButton,
} from '../types/emulator';

type NoticeTone = 'info' | 'error' | 'success';

interface Notice {
  tone: NoticeTone;
  message: string;
}

function bridgeUnavailable(): AppBridgeError {
  return {
    code: 'BRIDGE_UNAVAILABLE',
    message: 'Bridge Electron indisponivel. Rode o app com npm.cmd run dev.',
  };
}

function createFallbackSettings(): AppSettings {
  return createDefaultSettings('', '', '', '');
}

function createFallbackState(settings: AppSettings): LibraryStorageState {
  return createEmptyLibraryState(settings, new Date().toISOString());
}

export function App() {
  const [appSettings, setAppSettings] = useState<AppSettings>(createFallbackSettings);
  const [libraryState, setLibraryState] = useState<LibraryStorageState>(() => createFallbackState(createFallbackSettings()));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<RomFilterState>(defaultFilterState);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [inputState, setInputState] = useState<InputState>(createEmptyInputState);
  const [captureButton, setCaptureButton] = useState<VirtualButton | null>(null);
  const [mappingConflict, setMappingConflict] = useState<string | null>(null);
  const [gamepadState, setGamepadState] = useState<GamepadConnectionState>(readGamepadConnectionState);
  const [coreStatus, setCoreStatus] = useState<EmulatorCoreStatus>(() => getInitialCoreStatus());

  const selectedRom = useMemo(
    () => libraryState.items.find((item) => item.id === selectedId) ?? libraryState.items[0] ?? null,
    [libraryState.items, selectedId],
  );

  const visibleItems = useMemo(() => filterAndSortLibrary(libraryState.items, filters), [filters, libraryState.items]);

  const applyState = useCallback((state: LibraryStorageState, preferredSelectedId: string | null | undefined, settings: AppSettings) => {
    setLibraryState(state);
    setSelectedId((current) => {
      if (preferredSelectedId !== undefined) {
        return preferredSelectedId;
      }

      if (settings.general.startWithLastSelectedRom && settings.general.lastSelectedRomId) {
        const remembered = state.items.find((item) => item.id === settings.general.lastSelectedRomId);
        if (remembered) {
          return remembered.id;
        }
      }

      if (current && state.items.some((item) => item.id === current)) {
        return current;
      }

      return state.items[0]?.id ?? null;
    });
  }, []);

  const initializeApp = useCallback(async () => {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const [settingsResult, libraryResult] = await Promise.all([bridge.loadSettings(), bridge.loadLibrary()]);

    const nextSettings = settingsResult.ok ? settingsResult.data : createFallbackSettings();
    setAppSettings(nextSettings);

    if (libraryResult.ok) {
      applyState(libraryResult.data, undefined, nextSettings);
    } else {
      setNotice({ tone: 'error', message: libraryResult.error.message });
    }

    if (!settingsResult.ok) {
      setNotice({ tone: 'error', message: settingsResult.error.message });
    }
  }, [applyState]);

  useEffect(() => {
    void initializeApp();
  }, [initializeApp]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setGamepadState(readGamepadConnectionState());
    }, 160);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.code === 'F11') {
        event.preventDefault();
        void handleToggleFullscreen();
        return;
      }

      if (captureButton) {
        event.preventDefault();
        const conflict = findKeyboardConflict(appSettings.inputMapping, captureButton, event.code);
        const nextMapping = updateKeyboardBinding(appSettings.inputMapping, captureButton, event.code, formatKeyboardLabel(event));
        setMappingConflict(conflict ? `A tecla estava em uso por ${virtualButtonLabels[conflict]}. Os atalhos foram trocados.` : null);
        setCaptureButton(null);
        void handleUpdateSettings({ inputMapping: nextMapping }, false);
        return;
      }

      if (isEditableKeyTarget(event.target)) {
        return;
      }

      const button = resolveButtonFromKeyboardCode(appSettings.inputMapping, event.code);
      if (button) {
        event.preventDefault();
        if (event.repeat) {
          return;
        }
        setInputState((current) => pressVirtualButton(current, button, event.code));
      }
    }

    function handleKeyUp(event: KeyboardEvent): void {
      if (isEditableKeyTarget(event.target)) {
        return;
      }

      const button = resolveButtonFromKeyboardCode(appSettings.inputMapping, event.code);
      if (button) {
        event.preventDefault();
        setInputState((current) => releaseVirtualButton(current, button, event.code));
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [appSettings.inputMapping, captureButton]);

  useEffect(() => {
    if (!selectedId || !appSettings.general.startWithLastSelectedRom || selectedId === appSettings.general.lastSelectedRomId) {
      return;
    }

    void handleUpdateSettings({ general: { lastSelectedRomId: selectedId } }, false);
  }, [selectedId, appSettings.general.startWithLastSelectedRom, appSettings.general.lastSelectedRomId]);

  async function handleOpenRom(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    setIsOpening(true);
    setNotice(null);

    try {
      const result = await bridge.openRom();

      if (!result.ok) {
        setNotice({
          tone: result.error.code === 'SELECTION_CANCELLED' ? 'info' : 'error',
          message: result.error.message,
        });
        return;
      }

      applyState(result.data.state, result.data.item.id, appSettings);
      setNotice({ tone: 'success', message: 'ROM adicionada a biblioteca local.' });
    } finally {
      setIsOpening(false);
    }
  }

  async function handleUpdateRom(id: string, updates: RomLibraryItemUpdate): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    setIsBusy(true);
    const result = await bridge.updateRom(id, updates);
    setIsBusy(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    applyState(result.data, id, appSettings);
    setNotice({ tone: 'success', message: 'Metadados salvos localmente.' });
  }

  async function handleRemoveRom(id: string): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    if (appSettings.general.confirmBeforeRemove) {
      const item = libraryState.items.find((candidate) => candidate.id === id);
      const confirmed = window.confirm(`Remover ${item?.title || item?.name || 'esta ROM'} da biblioteca? O arquivo original nao sera apagado.`);
      if (!confirmed) {
        return;
      }
    }

    const result = await bridge.removeRom(id);
    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    applyState(result.data, null, appSettings);
    setNotice({ tone: 'success', message: 'ROM removida da biblioteca. O arquivo original nao foi apagado.' });
  }

  async function handleRefreshLibrary(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    setIsBusy(true);
    setNotice(null);
    const result = await bridge.refreshLibrary();
    setIsBusy(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    applyState(result.data, undefined, appSettings);
  }

  async function handleSelectCover(id: string): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.selectCover(id);
    if (!result.ok) {
      setNotice({
        tone: result.error.code === 'SELECTION_CANCELLED' ? 'info' : 'error',
        message: result.error.message,
      });
      return;
    }

    applyState(result.data, id, appSettings);
    setNotice({ tone: 'success', message: 'Capa local adicionada.' });
  }

  async function handleRelinkRom(id: string): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.relinkRom(id);
    if (!result.ok) {
      setNotice({
        tone: result.error.code === 'SELECTION_CANCELLED' ? 'info' : 'error',
        message: result.error.message,
      });
      return;
    }

    applyState(result.data, id, appSettings);
    setNotice({ tone: 'success', message: 'Arquivo localizado novamente.' });
  }

  async function handleExportLibrary(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.exportLibrary();
    if (!result.ok) {
      setNotice({
        tone: result.error.code === 'SELECTION_CANCELLED' ? 'info' : 'error',
        message: result.error.message,
      });
      return;
    }

    setNotice({ tone: 'success', message: `Biblioteca exportada: ${result.data.filePath}` });
  }

  async function handleImportLibrary(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.importLibrary();
    if (!result.ok) {
      setNotice({
        tone: result.error.code === 'SELECTION_CANCELLED' ? 'info' : 'error',
        message: result.error.message,
      });
      return;
    }

    applyState(result.data.state, undefined, appSettings);
    setNotice({
      tone: 'success',
      message: `Importacao concluida: ${result.data.importedCount} itens importados, ${result.data.skippedDuplicateCount} duplicados ignorados.`,
    });
  }

  async function handleUpdateSettings(updates: AppSettingsUpdate, showSuccess = true): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.updateSettings(updates);
    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    setAppSettings(result.data);
    setLibraryState((current) => ({ ...current, settings: result.data }));
    if (showSuccess) {
      setNotice({ tone: 'success', message: 'Configuracoes salvas localmente.' });
    }
  }

  async function handleResetInputMapping(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.resetInputMapping();
    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    setInputState(resetInputState());
    setAppSettings(result.data);
    setNotice({ tone: 'success', message: 'Mapeamento padrao restaurado.' });
  }

  async function handleToggleFullscreen(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.toggleFullscreen();
    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    setAppSettings(result.data.settings);
  }

  function updateFilters(nextFilters: Partial<RomFilterState>): void {
    setFilters((current) => ({ ...current, ...nextFilters }));
  }

  return (
    <main className="app-shell">
      <Header itemCount={libraryState.items.length} phaseLabel="Phase 4" />

      <section className="hero-panel" aria-labelledby="app-title">
        <div className="hero-copy">
          <p className="eyebrow">BlackRaptor Studio / input &amp; player lab</p>
          <h1 id="app-title">RetroGameRaptor</h1>
          <p className="subtitle">Local retro ROM launcher &amp; emulation sandbox</p>
        </div>
        <div className="hero-action">
          <RomOpenButton isOpening={isOpening} onOpen={handleOpenRom} />
          <button className="secondary-button" type="button" onClick={handleRefreshLibrary} disabled={isBusy}>
            Atualizar status
          </button>
          {notice ? (
            <p className={`notice notice-${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
              {notice.message}
            </p>
          ) : null}
        </div>
      </section>

      <section className="workspace-grid" aria-label="Area principal do RetroGameRaptor">
        <div className="main-column">
          <EmulatorPlayer
            selectedRom={selectedRom}
            inputState={inputState}
            inputMapping={appSettings.inputMapping}
            displaySettings={appSettings.display}
            audioSettings={appSettings.audio}
            onStatusChange={setCoreStatus}
            onUpdateSettings={handleUpdateSettings}
            onNotice={(message, tone) => setNotice({ message, tone })}
          />

          <section className="panel library-panel" aria-labelledby="library-title">
            <div className="panel-heading library-heading">
              <div>
                <p className="section-kicker">Local refs</p>
                <h2 id="library-title">Biblioteca local</h2>
              </div>
              <span className="counter">
                {visibleItems.length}/{libraryState.items.length}
              </span>
            </div>

            <div className="library-tools">
              <RomSearchBar value={filters.query} onChange={(query) => updateFilters({ query })} />
              <RomSortSelect value={filters.sortMode} onChange={(sortMode) => updateFilters({ sortMode })} />
              <RomFilters filters={filters} onChange={updateFilters} />
            </div>

            {libraryState.items.length === 0 ? (
              <EmptyState title="Biblioteca vazia" message="Adicione ROMs locais proprias para organizar metadados nesta fase." />
            ) : (
              <RomLibrary
                items={visibleItems}
                selectedId={selectedRom?.id}
                showFullPaths={appSettings.general.showFullPaths}
                onSelect={(item: RomLibraryItem) => setSelectedId(item.id)}
              />
            )}
          </section>
        </div>

        <aside className="side-column">
          <SettingsPanel
            settings={appSettings}
            inputState={inputState}
            gamepadState={gamepadState}
            captureButton={captureButton}
            mappingConflict={mappingConflict}
            onStartCapture={setCaptureButton}
            onUpdateSettings={handleUpdateSettings}
            onResetInputMapping={handleResetInputMapping}
            onExport={handleExportLibrary}
            onImport={handleImportLibrary}
          />
          <RomDetailsPanel
            item={selectedRom}
            isBusy={isBusy}
            onSave={handleUpdateRom}
            onRemove={handleRemoveRom}
            onSelectCover={handleSelectCover}
            onRelink={handleRelinkRom}
          />
          <CoreStatusPanel status={coreStatus} />
        </aside>
      </section>
    </main>
  );
}

function isEditableKeyTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || target.isContentEditable;
}
