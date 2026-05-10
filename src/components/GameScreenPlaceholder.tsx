import { platformLabels } from '../emulator/romLoader';
import type { RomMetadata } from '../types/emulator';

interface GameScreenPlaceholderProps {
  selectedRom: RomMetadata | null;
}

export function GameScreenPlaceholder({ selectedRom }: GameScreenPlaceholderProps) {
  return (
    <section className="panel screen-panel" aria-labelledby="game-screen-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Future runtime</p>
          <h2 id="game-screen-title">Game Screen Placeholder</h2>
        </div>
        <span className="status-chip">Core off</span>
      </div>

      <div className="game-screen">
        <div className="screen-grid" aria-hidden="true" />
        <div className="screen-message">
          <p>Emulação será implementada em fase futura.</p>
          {selectedRom ? (
            <span>
              {selectedRom.name} / {platformLabels[selectedRom.platform]}
            </span>
          ) : (
            <span>Aguardando arquivo local.</span>
          )}
        </div>
      </div>
    </section>
  );
}
