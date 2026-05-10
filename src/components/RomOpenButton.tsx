interface RomOpenButtonProps {
  isOpening: boolean;
  onOpen: () => void;
}

export function RomOpenButton({ isOpening, onOpen }: RomOpenButtonProps) {
  return (
    <button className="primary-button" type="button" onClick={onOpen} disabled={isOpening}>
      {isOpening ? 'Abrindo...' : 'Abrir ROM'}
    </button>
  );
}
