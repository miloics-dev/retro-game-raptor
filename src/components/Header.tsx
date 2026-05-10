interface HeaderProps {
  itemCount: number;
  phaseLabel?: string;
}

export function Header({ itemCount, phaseLabel = 'Phase 3' }: HeaderProps) {
  return (
    <header className="top-bar">
      <div className="brand-mark" aria-hidden="true">
        RGR
      </div>
      <div>
        <p className="brand-label">BlackRaptor Studio</p>
        <p className="brand-context">Development mode / {phaseLabel} / {itemCount} local refs</p>
      </div>
    </header>
  );
}
