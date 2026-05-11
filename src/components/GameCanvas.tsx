import type { RefObject } from 'react';
import { virtualButtonLabels } from '../services/settingsStorage';
import type { DisplaySettings, InputMapping } from '../types/emulator';

interface GameCanvasProps {
  screenRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  displaySettings: DisplaySettings;
  inputMapping: InputMapping;
  overlayMessage: string | null;
}

export function GameCanvas({ screenRef, canvasRef, displaySettings, inputMapping, overlayMessage }: GameCanvasProps) {
  const screenClassName = [
    'game-screen',
    'emulator-screen',
    `game-screen-${displaySettings.scale}`,
    `game-screen-${displaySettings.aspectRatio}`,
    `game-screen-${displaySettings.filter}`,
  ].join(' ');

  return (
    <div ref={screenRef} className={screenClassName}>
      <canvas ref={canvasRef} className="emulator-canvas" width={160} height={144} aria-label="Tela do core Game Boy/Game Boy Color" />

      {overlayMessage ? (
        <div className="screen-message player-screen-message">
          <p>{overlayMessage}</p>
        </div>
      ) : null}

      {displaySettings.showInfoOverlay ? (
        <div className="screen-overlay" aria-label="Controles mapeados">
          {inputMapping.bindings.map((binding) => (
            <span key={binding.button}>
              {virtualButtonLabels[binding.button]} {binding.keyboardLabel}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
