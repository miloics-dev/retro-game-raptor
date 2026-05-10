import { RomCard } from './RomCard';
import type { RomLibraryItem } from '../types/emulator';

interface RomLibraryProps {
  items: RomLibraryItem[];
  selectedId?: string;
  onSelect: (item: RomLibraryItem) => void;
}

export function RomLibrary({ items, selectedId, onSelect }: RomLibraryProps) {
  if (items.length === 0) {
    return (
      <div className="inline-empty">
        <p>Nenhuma ROM encontrada com os filtros atuais.</p>
      </div>
    );
  }

  return (
    <div className="rom-grid">
      {items.map((item) => (
        <RomCard key={item.id} item={item} isSelected={item.id === selectedId} onSelect={() => onSelect(item)} />
      ))}
    </div>
  );
}
