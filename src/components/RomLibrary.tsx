import { RomCard } from './RomCard';
import type { RomMetadata } from '../types/emulator';

interface RomLibraryProps {
  roms: RomMetadata[];
  selectedPath?: string;
  onSelect: (rom: RomMetadata) => void;
  onRemove: (filePath: string) => void;
}

export function RomLibrary({ roms, selectedPath, onSelect, onRemove }: RomLibraryProps) {
  return (
    <section className="panel library-panel" aria-labelledby="recent-library-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Local refs</p>
          <h2 id="recent-library-title">Biblioteca recente</h2>
        </div>
        <span className="counter">{roms.length}</span>
      </div>

      {roms.length === 0 ? (
        <div className="empty-state">
          <p>Nenhuma ROM adicionada.</p>
        </div>
      ) : (
        <div className="rom-list">
          {roms.map((rom) => (
            <RomCard
              key={rom.path}
              rom={rom}
              isSelected={rom.path === selectedPath}
              onSelect={() => onSelect(rom)}
              onRemove={() => onRemove(rom.path)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
