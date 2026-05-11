import { getDisplayTitle, platformLabels } from '../services/romMetadata';
import { virtualButtonLabels } from '../services/settingsStorage';
import type { DisplaySettings, InputMapping, RomLibraryItem } from '../types/emulator';

interface GameScreenPlaceholderProps {
  selectedRom: RomLibraryItem | null;
  inputMapping: InputMapping;
  displaySettings: DisplaySettings;
}

export function GameScreenPlaceholder({ selectedRom, inputMapping, displaySettings }: GameScreenPlaceholderProps) {
  const scaleLabel = displaySettings.scale === 'auto' ? 'Auto' : displaySettings.scale;
  const screenClassName = [
    'game-screen',
    `game-screen-${displaySettings.scale}`,
    `game-screen-${displaySettings.aspectRatio}`,
    `game-screen-${displaySettings.filter}`,
  ].join(' ');

  return (
    <section className="panel screen-panel" aria-labelledby="game-screen-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Fallback player</p>
          <h2 id="game-screen-title">Game Screen Fallback</h2>
        </div>
        <span className="status-chip">Core off / {scaleLabel}</span>
      </div>

      <div className={screenClassName}>
        <div className="screen-message">
          {selectedRom ? (
            <>
              <p>{getDisplayTitle(selectedRom)}</p>
              <span>{platformLabels[selectedRom.platform]}</span>
              <strong>{selectedRom.extension === '.nds' ? 'Nintendo DS segue sem core.' : 'Carregue a ROM no player experimental GB/GBC.'}</strong>
              <button className="future-run-button" type="button" disabled>
                Use o player Game Boy / Game Boy Color
              </button>
            </>
          ) : (
            <>
              <p>Selecione uma ROM da biblioteca.</p>
              <span>O player experimental da Fase 4 aceita apenas .gb e .gbc.</span>
            </>
          )}
        </div>

        {selectedRom && displaySettings.showInfoOverlay ? (
          <div className="screen-overlay" aria-label="Controles mapeados">
            {inputMapping.bindings.map((binding) => (
              <span key={binding.button}>
                {virtualButtonLabels[binding.button]} {binding.keyboardLabel}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
