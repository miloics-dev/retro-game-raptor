import { platformLabels } from '../services/romMetadata';
import type { RomFilterState, RomPlatform } from '../types/emulator';

interface RomFiltersProps {
  filters: RomFilterState;
  onChange: (filters: Partial<RomFilterState>) => void;
}

const platformOptions: Array<{ value: RomPlatform | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'game-boy', label: platformLabels['game-boy'] },
  { value: 'game-boy-color', label: platformLabels['game-boy-color'] },
  { value: 'nintendo-ds', label: platformLabels['nintendo-ds'] },
  { value: 'unknown', label: platformLabels.unknown },
];

export function RomFilters({ filters, onChange }: RomFiltersProps) {
  return (
    <div className="filters-wrap" aria-label="Filtros da biblioteca">
      <div className="segmented-control">
        {platformOptions.map((option) => (
          <button
            key={option.value}
            className={filters.platform === option.value ? 'active' : ''}
            type="button"
            onClick={() => onChange({ platform: option.value })}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="toggle-row">
        <label>
          <input
            type="checkbox"
            checked={filters.favoritesOnly}
            onChange={(event) => onChange({ favoritesOnly: event.target.checked })}
          />
          Favoritos
        </label>
        <label>
          <input type="checkbox" checked={filters.missingOnly} onChange={(event) => onChange({ missingOnly: event.target.checked })} />
          Arquivos ausentes
        </label>
        <label>
          <input type="checkbox" checked={filters.recentOnly} onChange={(event) => onChange({ recentOnly: event.target.checked })} />
          Recentes
        </label>
      </div>
    </div>
  );
}
