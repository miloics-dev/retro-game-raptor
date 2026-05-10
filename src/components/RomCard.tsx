import { platformLabels } from '../emulator/romLoader';
import type { RomMetadata } from '../types/emulator';

interface RomCardProps {
  rom: RomMetadata;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function RomCard({ rom, isSelected, onSelect, onRemove }: RomCardProps) {
  const addedAt = dateFormatter.format(new Date(rom.addedAt));

  return (
    <article className={`rom-card ${isSelected ? 'rom-card-selected' : ''}`}>
      <button className="rom-card-main" type="button" onClick={onSelect}>
        <span className="rom-name">{rom.name}</span>
        <span className="rom-meta-line">
          {platformLabels[rom.platform]} / {rom.extension.toUpperCase()} / {rom.sizeMb.toFixed(2)} MB
        </span>
        <span className="rom-path">{rom.path}</span>
        <span className="rom-date">Adicionada em {addedAt}</span>
      </button>
      <button className="ghost-button" type="button" onClick={onRemove} aria-label={`Remover ${rom.name}`}>
        Remover
      </button>
    </article>
  );
}
