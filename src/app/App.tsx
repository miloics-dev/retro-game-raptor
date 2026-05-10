import { useCallback, useEffect, useMemo, useState } from 'react';
import { CoreStatusPanel } from '../components/CoreStatusPanel';
import { EmptyState } from '../components/EmptyState';
import { GameScreenPlaceholder } from '../components/GameScreenPlaceholder';
import { Header } from '../components/Header';
import { RomDetailsPanel } from '../components/RomDetailsPanel';
import { RomFilters } from '../components/RomFilters';
import { RomLibrary } from '../components/RomLibrary';
import { RomOpenButton } from '../components/RomOpenButton';
import { RomSearchBar } from '../components/RomSearchBar';
import { RomSortSelect } from '../components/RomSortSelect';
import { SettingsPanel } from '../components/SettingsPanel';
import { getInitialCoreStatus } from '../emulator/coreManager';
import { createDefaultSettings, createEmptyLibraryState } from '../services/libraryStorage';
import { defaultFilterState, filterAndSortLibrary } from '../services/romMetadata';
import type {
  AppBridgeError,
  LibraryStorageState,
  RomFilterState,
  RomLibraryItem,
  RomLibraryItemUpdate,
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

function createFallbackState(): LibraryStorageState {
  return createEmptyLibraryState(createDefaultSettings('', '', ''), new Date().toISOString());
}

export function App() {
  const [libraryState, setLibraryState] = useState<LibraryStorageState>(createFallbackState);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<RomFilterState>(defaultFilterState);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const coreStatus = useMemo(() => getInitialCoreStatus(), []);

  const selectedRom = useMemo(
    () => libraryState.items.find((item) => item.id === selectedId) ?? libraryState.items[0] ?? null,
    [libraryState.items, selectedId],
  );

  const visibleItems = useMemo(() => filterAndSortLibrary(libraryState.items, filters), [filters, libraryState.items]);

  const applyState = useCallback((state: LibraryStorageState, preferredSelectedId?: string | null) => {
    setLibraryState(state);
    setSelectedId((current) => {
      if (preferredSelectedId !== undefined) {
        return preferredSelectedId;
      }

      if (current && state.items.some((item) => item.id === current)) {
        return current;
      }

      return state.items[0]?.id ?? null;
    });
  }, []);

  const loadLibrary = useCallback(async () => {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.loadLibrary();
    if (result.ok) {
      applyState(result.data);
      return;
    }

    setNotice({ tone: 'error', message: result.error.message });
  }, [applyState]);

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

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

      applyState(result.data.state, result.data.item.id);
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

    applyState(result.data, id);
    setNotice({ tone: 'success', message: 'Metadados salvos localmente.' });
  }

  async function handleRemoveRom(id: string): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.removeRom(id);
    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    applyState(result.data, null);
    setNotice({ tone: 'success', message: 'ROM removida da biblioteca. O arquivo original nao foi apagado.' });
  }

  async function handleRefreshLibrary(): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    setIsBusy(true);
    const result = await bridge.refreshLibrary();
    setIsBusy(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    applyState(result.data);
    setNotice({ tone: 'success', message: 'Status dos arquivos atualizado.' });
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

    applyState(result.data, id);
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

    applyState(result.data, id);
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

    applyState(result.data.state);
    setNotice({
      tone: 'success',
      message: `Importacao concluida: ${result.data.importedCount} itens importados, ${result.data.skippedDuplicateCount} duplicados ignorados.`,
    });
  }

  function updateFilters(nextFilters: Partial<RomFilterState>): void {
    setFilters((current) => ({ ...current, ...nextFilters }));
  }

  return (
    <main className="app-shell">
      <Header itemCount={libraryState.items.length} />

      <section className="hero-panel" aria-labelledby="app-title">
        <div className="hero-copy">
          <p className="eyebrow">BlackRaptor Studio / local desktop library</p>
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
          <GameScreenPlaceholder selectedRom={selectedRom} />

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
              <RomLibrary items={visibleItems} selectedId={selectedRom?.id} onSelect={(item: RomLibraryItem) => setSelectedId(item.id)} />
            )}
          </section>
        </div>

        <aside className="side-column">
          <RomDetailsPanel
            item={selectedRom}
            isBusy={isBusy}
            onSave={handleUpdateRom}
            onRemove={handleRemoveRom}
            onSelectCover={handleSelectCover}
            onRelink={handleRelinkRom}
          />
          <CoreStatusPanel status={coreStatus} />
          <SettingsPanel settings={libraryState.settings} onExport={handleExportLibrary} onImport={handleImportLibrary} />
        </aside>
      </section>
    </main>
  );
}
