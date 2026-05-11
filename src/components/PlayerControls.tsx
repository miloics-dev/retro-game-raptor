import type { AudioSettings, PlayerControlsState } from '../types/emulator';

interface PlayerControlsProps {
  controls: PlayerControlsState;
  audio: AudioSettings;
  isBusy: boolean;
  onLoad: () => Promise<void>;
  onPlay: () => Promise<void>;
  onPause: () => Promise<void>;
  onResume: () => Promise<void>;
  onReset: () => Promise<void>;
  onStop: () => Promise<void>;
  onToggleAudio: (enabled: boolean) => Promise<void>;
}

export function PlayerControls({
  controls,
  audio,
  isBusy,
  onLoad,
  onPlay,
  onPause,
  onResume,
  onReset,
  onStop,
  onToggleAudio,
}: PlayerControlsProps) {
  return (
    <div className="player-controls" aria-label="Controles do player experimental">
      <button className="primary-button" type="button" onClick={() => void onLoad()} disabled={!controls.canLoad || isBusy}>
        Carregar ROM selecionada
      </button>
      <button className="secondary-button" type="button" onClick={() => void onPlay()} disabled={!controls.canPlay || isBusy}>
        Play
      </button>
      <button className="secondary-button" type="button" onClick={() => void onPause()} disabled={!controls.canPause || isBusy}>
        Pause
      </button>
      <button className="secondary-button" type="button" onClick={() => void onResume()} disabled={!controls.canResume || isBusy}>
        Resume
      </button>
      <button className="secondary-button" type="button" onClick={() => void onReset()} disabled={!controls.canReset || isBusy}>
        Reset
      </button>
      <button className="secondary-button" type="button" onClick={() => void onStop()} disabled={!controls.canStop || isBusy}>
        Stop
      </button>
      <label className="player-audio-toggle">
        <input
          type="checkbox"
          checked={audio.enabled && !audio.muted}
          onChange={(event) => void onToggleAudio(event.target.checked)}
          disabled={!controls.canUseAudio || isBusy}
        />
        <span>Audio</span>
      </label>
    </div>
  );
}
