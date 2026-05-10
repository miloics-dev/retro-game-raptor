interface RomSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function RomSearchBar({ value, onChange }: RomSearchBarProps) {
  return (
    <label className="field search-field">
      <span>Busca</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Nome, titulo, plataforma, nota ou tag"
      />
    </label>
  );
}
