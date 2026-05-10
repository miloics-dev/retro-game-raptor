import { sortLabels } from '../services/romMetadata';
import type { RomSortMode } from '../types/emulator';

interface RomSortSelectProps {
  value: RomSortMode;
  onChange: (value: RomSortMode) => void;
}

const sortOptions = Object.entries(sortLabels) as Array<[RomSortMode, string]>;

export function RomSortSelect({ value, onChange }: RomSortSelectProps) {
  return (
    <label className="field sort-field">
      <span>Ordenar</span>
      <select value={value} onChange={(event) => onChange(event.target.value as RomSortMode)}>
        {sortOptions.map(([mode, label]) => (
          <option key={mode} value={mode}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
