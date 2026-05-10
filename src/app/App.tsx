import { useCallback, useEffect, useMemo, useState } from 'react';
import { CoreStatusPanel } from '../components/CoreStatusPanel';
import { GameScreenPlaceholder } from '../components/GameScreenPlaceholder';
import { Header } from '../components/Header';
import { RomLibrary } from '../components/RomLibrary';
import { RomOpenButton } from '../components/RomOpenButton';
import { getInitialCoreStatus } from '../emulator/coreManager';
import type { AppBridgeError, RomMetadata } from '../types/emulator';

type NoticeTone = 'info' | 'error' | 'success';

interface Notice {
  tone: NoticeTone;
  message: string;
}

function bridgeUnavailable(): AppBridgeError {
  return {
    code: 'BRIDGE_UNAVAILABLE',
    message: 'Bridge Electron indisponivel. Rode o app com npm run dev.',
  };
}

export function App() {
  const [library, setLibrary] = useState<RomMetadata[]>([]);
  const [selectedRom, setSelectedRom] = useState<RomMetadata | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const coreStatus = useMemo(() => getInitialCoreStatus(), []);

  const loadLibrary = useCallback(async () => {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.loadRecentLibrary();
    if (result.ok) {
      setLibrary(result.data);
      setSelectedRom(result.data[0] ?? null);
      return;
    }

    setNotice({ tone: 'error', message: result.error.message });
  }, []);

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

      setLibrary(result.data.library);
      setSelectedRom(result.data.rom);
      setNotice({ tone: 'success', message: 'ROM adicionada a biblioteca recente.' });
    } finally {
      setIsOpening(false);
    }
  }

  async function handleRemoveRom(filePath: string): Promise<void> {
    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setNotice({ tone: 'error', message: bridgeUnavailable().message });
      return;
    }

    const result = await bridge.removeRom(filePath);
    if (!result.ok) {
      setNotice({ tone: 'error', message: result.error.message });
      return;
    }

    setLibrary(result.data);
    setSelectedRom((current) => {
      if (!current || current.path !== filePath) {
        return current;
      }

      return result.data[0] ?? null;
    });
    setNotice({ tone: 'success', message: 'Item removido da biblioteca recente.' });
  }

  return (
    <main className="app-shell">
      <Header />

      <section className="hero-panel" aria-labelledby="app-title">
        <div className="hero-copy">
          <p className="eyebrow">BlackRaptor Studio / local desktop lab</p>
          <h1 id="app-title">RetroGameRaptor</h1>
          <p className="subtitle">Local retro ROM launcher &amp; emulation sandbox</p>
        </div>
        <div className="hero-action">
          <RomOpenButton isOpening={isOpening} onOpen={handleOpenRom} />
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
          <RomLibrary roms={library} selectedPath={selectedRom?.path} onSelect={setSelectedRom} onRemove={handleRemoveRom} />
        </div>
        <aside className="side-column">
          <CoreStatusPanel status={coreStatus} />
        </aside>
      </section>
    </main>
  );
}
