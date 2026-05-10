interface HeaderProps {
  itemCount: number;
}

export function Header({ itemCount }: HeaderProps) {
  return (
    <header className="top-bar">
      <div className="brand-mark" aria-hidden="true">
        RGR
      </div>
      <div>
        <p className="brand-label">BlackRaptor Studio</p>
        <p className="brand-context">Development mode / Phase 2 / {itemCount} local refs</p>
      </div>
    </header>
  );
}
