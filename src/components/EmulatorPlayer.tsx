import { useEffect, useMemo, useRef, useState } from 'react';
import { createEmulatorCoreManager, statusFromRuntime, type EmulatorCoreManager } from '../emulator/coreManager';
import { getDisplayTitle, platformLabels } from '../services/romMetadata';
import type {
  AppSettingsUpdate,
  AudioSettings,
  DisplaySettings,
  EmulatorCoreStatus,
  EmulatorRuntimeState,
  ExecutableRomExtension,
  InputMapping,
  InputState,
  PlayerControlsState,
  RomLibraryItem,
  SupportedExecutablePlatform,
} from '../types/emulator';
import { GameCanvas } from './GameCanvas';
import { PlayerControls } from './PlayerControls';
import { PlayerStatusBar } from './PlayerStatusBar';

type NoticeTone = 'info' | 'error' | 'success';

interface EmulatorPlayerProps {
  selectedRom: RomLibraryItem | null;
  inputState: InputState;
  inputMapping: InputMapping;
  displaySettings: DisplaySettings;
  audioSettings: AudioSettings;
  onStatusChange: (status: EmulatorCoreStatus) => void;
  onUpdateSettings: (updates: AppSettingsUpdate, showSuccess?: boolean) => Promise<void>;
  onNotice: (message: string, tone: NoticeTone) => void;
}

export function EmulatorPlayer({
  selectedRom,
  inputState,
  inputMapping,
  displaySettings,
  audioSettings,
  onStatusChange,
  onUpdateSettings,
  onNotice,
}: EmulatorPlayerProps) {
  const managerRef = useRef<EmulatorCoreManager | null>(null);
  if (!managerRef.current) {
    managerRef.current = createEmulatorCoreManager();
  }

  const manager = managerRef.current;
  const screenRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [runtime, setRuntime] = useState<EmulatorRuntimeState>(() => manager.getRuntimeState());
  const [isBusy, setIsBusy] = useState(false);
  const [localMessage, setLocalMessage] = useState<string | null>(null);

  const executablePlatform = useMemo(() => (selectedRom ? getExecutablePlatform(selectedRom.extension) : null), [selectedRom]);
  const selectedLoaded = Boolean(selectedRom && runtime.loaded && runtime.currentRomId === selectedRom.id);
  const scaleLabel = displaySettings.scale === 'auto' ? 'Auto' : displaySettings.scale;

  const controls: PlayerControlsState = {
    canLoad: Boolean(selectedRom && selectedRom.fileStatus === 'found' && executablePlatform),
    canPlay: selectedLoaded && runtime.lifecycleState === 'ready',
    canPause: selectedLoaded && runtime.lifecycleState === 'running',
    canResume: selectedLoaded && runtime.lifecycleState === 'paused',
    canReset: selectedLoaded && runtime.loaded,
    canStop: selectedLoaded && runtime.loaded,
    canUseAudio: true,
  };

  const overlayMessage = resolveOverlayMessage(selectedRom, executablePlatform, selectedLoaded, runtime, localMessage);

  useEffect(() => {
    onStatusChange(statusFromRuntime(runtime));
  }, [onStatusChange, runtime]);

  useEffect(() => {
    setLocalMessage(null);
  }, [selectedRom?.id]);

  useEffect(() => {
    if (!selectedLoaded) {
      return undefined;
    }

    let cancelled = false;
    void manager.sendInput(inputState).then((nextRuntime) => {
      if (!cancelled) {
        setRuntime(nextRuntime);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [inputState, manager, selectedLoaded]);

  useEffect(() => {
    if (!runtime.loaded) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setRuntime(manager.getRuntimeState());
    }, 500);

    return () => window.clearInterval(interval);
  }, [manager, runtime.loaded]);

  useEffect(() => {
    function handlePlayerFullscreenToggle(): void {
      void togglePlayerFullscreen();
    }

    window.addEventListener('retroGameRaptor:toggle-player-fullscreen', handlePlayerFullscreenToggle);

    return () => {
      window.removeEventListener('retroGameRaptor:toggle-player-fullscreen', handlePlayerFullscreenToggle);
      void manager.stop();
    };
  }, [manager]);

  async function togglePlayerFullscreen(): Promise<void> {
    const screen = screenRef.current;
    if (!screen) {
      setLocalMessage('Tela de emulacao indisponivel para tela cheia.');
      return;
    }

    try {
      if (document.fullscreenElement === screen) {
        await document.exitFullscreen();
        return;
      }

      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }

      await screen.requestFullscreen();
    } catch {
      setLocalMessage('Falha ao alternar tela cheia da tela de emulacao.');
    }
  }

  async function handleLoad(): Promise<void> {
    if (!selectedRom) {
      setLocalMessage('Selecione uma ROM da biblioteca.');
      return;
    }

    if (!canvasRef.current) {
      setLocalMessage('Canvas do player indisponivel.');
      return;
    }

    if (selectedRom.fileStatus === 'missing') {
      setLocalMessage('Arquivo ausente ou movido. Localize a ROM novamente antes de executar.');
      return;
    }

    if (!executablePlatform) {
      setLocalMessage(selectedRom.extension === '.nds' ? 'Core de Nintendo DS ainda nao implementado.' : 'Arquivo nao suportado nesta fase.');
      return;
    }

    const bridge = window.retroGameRaptor;
    if (!bridge) {
      setLocalMessage('Bridge Electron indisponivel. Rode o app com npm.cmd run dev.');
      return;
    }

    setIsBusy(true);
    setLocalMessage('Lendo ROM local pelo processo principal.');
    const binaryResult = await bridge.readRomBinary(selectedRom.id);

    if (!binaryResult.ok) {
      setIsBusy(false);
      setLocalMessage(binaryResult.error.message);
      onNotice(binaryResult.error.message, binaryResult.error.code === 'ROM_EXECUTION_UNSUPPORTED' ? 'info' : 'error');
      return;
    }

    const result = await manager.loadRom({
      rom: selectedRom,
      binary: binaryResult.data,
      canvas: canvasRef.current,
      audio: audioSettings,
    });
    setRuntime(result.runtime);
    setIsBusy(false);

    if (!result.ok) {
      setLocalMessage(result.runtime.message);
      onNotice(result.runtime.message, 'error');
      return;
    }

    setLocalMessage(null);
    onNotice(`${getDisplayTitle(selectedRom)} carregada no core experimental.`, 'success');
  }

  async function runAction(action: () => Promise<EmulatorRuntimeState>): Promise<void> {
    setIsBusy(true);
    const nextRuntime = await action();
    setRuntime(nextRuntime);
    setIsBusy(false);

    if (nextRuntime.error) {
      setLocalMessage(nextRuntime.error.message);
      onNotice(nextRuntime.error.message, 'error');
    } else {
      setLocalMessage(null);
    }
  }

  async function handleToggleAudio(enabled: boolean): Promise<void> {
    await onUpdateSettings({ audio: { enabled, muted: !enabled } }, false);
    if (runtime.loaded) {
      setLocalMessage('A alteracao de audio sera aplicada no proximo carregamento da ROM.');
    }
  }

  return (
    <section className="panel screen-panel player-panel" aria-labelledby="game-screen-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Experimental core</p>
          <h2 id="game-screen-title">Game Boy / Game Boy Color Player</h2>
        </div>
        <span className="status-chip">{runtime.lifecycleState} / {scaleLabel}</span>
      </div>

      <GameCanvas
        screenRef={screenRef}
        canvasRef={canvasRef}
        displaySettings={displaySettings}
        inputMapping={inputMapping}
        overlayMessage={overlayMessage}
      />

      <div className="player-meta">
        <div>
          <p className="player-title">{selectedRom ? getDisplayTitle(selectedRom) : 'Nenhuma ROM selecionada'}</p>
          <span>
            {selectedRom ? `${platformLabels[selectedRom.platform]} / ${selectedRom.extension.toUpperCase()}` : 'Selecione um item da biblioteca'}
          </span>
        </div>
        <p className="player-message">{localMessage ?? runtime.message}</p>
      </div>

      <PlayerStatusBar runtime={runtime} />
      <PlayerControls
        controls={controls}
        audio={audioSettings}
        isBusy={isBusy}
        onLoad={handleLoad}
        onPlay={() => runAction(manager.play)}
        onPause={() => runAction(manager.pause)}
        onResume={() => runAction(manager.resume)}
        onReset={() => runAction(manager.reset)}
        onStop={() => runAction(manager.stop)}
        onToggleAudio={handleToggleAudio}
      />
    </section>
  );
}

function getExecutablePlatform(extension: string): SupportedExecutablePlatform | null {
  const normalized = extension.toLowerCase() as ExecutableRomExtension;
  if (normalized === '.gb') {
    return 'game-boy';
  }

  if (normalized === '.gbc') {
    return 'game-boy-color';
  }

  return null;
}

function resolveOverlayMessage(
  selectedRom: RomLibraryItem | null,
  executablePlatform: SupportedExecutablePlatform | null,
  selectedLoaded: boolean,
  runtime: EmulatorRuntimeState,
  localMessage: string | null,
): string | null {
  if (localMessage) {
    return localMessage;
  }

  if (!selectedRom) {
    return 'Selecione uma ROM da biblioteca.';
  }

  if (selectedRom.fileStatus === 'missing') {
    return 'Arquivo ausente ou movido.';
  }

  if (!executablePlatform) {
    return selectedRom.extension === '.nds' ? 'Core de Nintendo DS ainda nao implementado.' : 'Arquivo nao suportado nesta fase.';
  }

  if (!selectedLoaded) {
    return 'Carregue a ROM selecionada para iniciar o core.';
  }

  if (runtime.lifecycleState === 'ready') {
    return 'ROM carregada. Pressione Play.';
  }

  if (runtime.lifecycleState === 'paused') {
    return 'Core pausado.';
  }

  if (runtime.lifecycleState === 'error') {
    return runtime.error?.message ?? runtime.message;
  }

  return null;
}
