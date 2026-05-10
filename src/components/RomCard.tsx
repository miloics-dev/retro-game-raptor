import { getDisplayTitle, platformLabels } from '../services/romMetadata';
import type { RomLibraryItem } from '../types/emulator';

interface RomCardProps {
  item: RomLibraryItem;
  isSelected: boolean;
  showFullPath: boolean;
  onSelect: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function RomCard({ item, isSelected, showFullPath, onSelect }: RomCardProps) {
  const addedAt = dateFormatter.format(new Date(item.addedAt));
  const title = getDisplayTitle(item);

  return (
    <article className={`rom-card ${isSelected ? 'rom-card-selected' : ''} ${item.fileStatus === 'missing' ? 'rom-card-missing' : ''}`}>
      <button className="rom-card-main" type="button" onClick={onSelect}>
        <span className="cover-thumb">
          {item.cover?.dataUrl ? <img src={item.cover.dataUrl} alt="" /> : <span>{item.extension.replace('.', '').toUpperCase()}</span>}
        </span>
        <span className="rom-card-copy">
          <span className="rom-card-title-row">
            <span className="rom-name">{title}</span>
            {item.favorite ? <span className="favorite-mark">Fav</span> : null}
          </span>
          <span className="rom-meta-line">
            {platformLabels[item.platform]} / {item.extension.toUpperCase()} / {item.sizeMb.toFixed(2)} MB
          </span>
          {showFullPath ? <span className="rom-meta-line path-line">{item.path}</span> : null}
          <span className="rom-meta-line">Adicionada em {addedAt}</span>
          <span className={`file-status file-status-${item.fileStatus}`}>
            {item.fileStatus === 'found' ? 'Arquivo encontrado' : 'Arquivo ausente ou movido'}
          </span>
          {item.tags.length > 0 ? (
            <span className="tag-list compact-tags">
              {item.tags.slice(0, 3).map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </span>
          ) : null}
        </span>
      </button>
    </article>
  );
}
