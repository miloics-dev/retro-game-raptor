import { getDisplayTitle, platformLabels } from '../services/romMetadata';
import type { RomLibraryItem } from '../types/emulator';

interface GameScreenPlaceholderProps {
  selectedRom: RomLibraryItem | null;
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
        <div className="screen-message">
          {selectedRom ? (
            <>
              <p>{getDisplayTitle(selectedRom)}</p>
              <span>{platformLabels[selectedRom.platform]}</span>
              <strong>Core de emulacao ainda nao implementado.</strong>
            </>
          ) : (
            <>
              <p>Selecione uma ROM da biblioteca.</p>
              <span>A tela real sera tratada em fase futura.</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
