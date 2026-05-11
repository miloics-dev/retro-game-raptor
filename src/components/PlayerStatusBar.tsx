import { platformLabels } from '../services/romMetadata';
import type { EmulatorRuntimeState } from '../types/emulator';

interface PlayerStatusBarProps {
  runtime: EmulatorRuntimeState;
}

export function PlayerStatusBar({ runtime }: PlayerStatusBarProps) {
  return (
    <div className="player-status-bar" role="status">
      <span>Estado: {runtime.lifecycleState}</span>
      <span>Core: {runtime.loaded ? 'WasmBoy' : 'nenhum'}</span>
      <span>Plataforma: {runtime.currentPlatform ? platformLabels[runtime.currentPlatform] : 'aguardando'}</span>
      <span>FPS: {runtime.fps ?? '--'}</span>
      <span>Audio: {runtime.audio.enabled && !runtime.audio.muted ? 'ligado' : 'desligado'}</span>
    </div>
  );
}
