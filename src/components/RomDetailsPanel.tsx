import { useEffect, useState } from 'react';
import { getDisplayTitle, normalizeTags, originLabels, parseTags, platformLabels, regionLabels } from '../services/romMetadata';
import type { RomLibraryItem, RomLibraryItemUpdate, RomOriginType, RomPlatform, RomRegion } from '../types/emulator';

interface RomDetailsPanelProps {
  item: RomLibraryItem | null;
  isBusy: boolean;
  onSave: (id: string, updates: RomLibraryItemUpdate) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onSelectCover: (id: string) => Promise<void>;
  onRelink: (id: string) => Promise<void>;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

const platformOptions: RomPlatform[] = ['game-boy', 'game-boy-color', 'nintendo-ds', 'unknown'];
const regionOptions: RomRegion[] = ['usa', 'europe', 'japan', 'brazil', 'unknown'];
const originOptions: RomOriginType[] = ['homebrew', 'own-dump', 'unknown'];

export function RomDetailsPanel({ item, isBusy, onSave, onRemove, onSelectCover, onRelink }: RomDetailsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<RomPlatform>('unknown');
  const [region, setRegion] = useState<RomRegion>('unknown');
  const [originType, setOriginType] = useState<RomOriginType>('unknown');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (!item) {
      setTitle('');
      setPlatform('unknown');
      setRegion('unknown');
      setOriginType('unknown');
      setNotes('');
      setTags('');
      return;
    }

    setTitle(getDisplayTitle(item));
    setPlatform(item.platform);
    setRegion(item.region);
    setOriginType(item.originType);
    setNotes(item.notes);
    setTags(item.tags.join(', '));
  }, [item]);

  if (!item) {
    return (
      <section className={`panel details-panel ${isOpen ? 'collapsible-panel-open' : ''}`} aria-labelledby="details-title">
        <button className="collapsible-card-toggle" type="button" aria-expanded={isOpen} onClick={() => setIsOpen((current) => !current)}>
          <h2 id="details-title">Detalhes da ROM</h2>
          <span className="collapsible-chevron" aria-hidden="true" />
        </button>
        <div className="collapsible-content details-empty" hidden={!isOpen}>
          <p>Selecione uma ROM para editar metadados locais.</p>
        </div>
      </section>
    );
  }

  const currentItem = item;

  async function handleSave(): Promise<void> {
    await onSave(currentItem.id, {
      title,
      platform,
      region,
      originType,
      notes,
      tags: normalizeTags(parseTags(tags)),
    });
  }

  async function handleFavorite(): Promise<void> {
    await onSave(currentItem.id, { favorite: !currentItem.favorite });
  }

  return (
    <section className={`panel details-panel ${isOpen ? 'collapsible-panel-open' : ''}`} aria-labelledby="details-title">
      <button className="collapsible-card-toggle" type="button" aria-expanded={isOpen} onClick={() => setIsOpen((current) => !current)}>
        <h2 id="details-title">Detalhes da ROM</h2>
        <span className="collapsible-chevron" aria-hidden="true" />
      </button>

      <div className="collapsible-content" hidden={!isOpen}>
        <div className="details-cover">
          <div className="cover-preview">
            {currentItem.cover?.dataUrl ? <img src={currentItem.cover.dataUrl} alt="" /> : <span>Sem capa</span>}
          </div>
          <div className="details-cover-actions">
            <button className="secondary-button full-button" type="button" onClick={() => onSelectCover(currentItem.id)}>
              Escolher capa local
            </button>
            <button className="icon-text-button full-button" type="button" onClick={handleFavorite}>
              {currentItem.favorite ? 'Favorito' : 'Marcar favorito'}
            </button>
          </div>
        </div>

        <div className="details-form">
          <label className="field">
            <span>Titulo personalizado</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>

          <label className="field">
            <span>Plataforma</span>
            <select value={platform} onChange={(event) => setPlatform(event.target.value as RomPlatform)}>
              {platformOptions.map((option) => (
                <option key={option} value={option}>
                  {platformLabels[option]}
                </option>
              ))}
            </select>
          </label>

          <div className="metadata-grid">
            <label className="field">
              <span>Regiao</span>
              <select value={region} onChange={(event) => setRegion(event.target.value as RomRegion)}>
                {regionOptions.map((option) => (
                  <option key={option} value={option}>
                    {regionLabels[option]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Origem</span>
              <select value={originType} onChange={(event) => setOriginType(event.target.value as RomOriginType)}>
                {originOptions.map((option) => (
                  <option key={option} value={option}>
                    {originLabels[option]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span>Tags</span>
            <input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="ex: puzzle, color, demo" />
          </label>

          <label className="field">
            <span>Notas</span>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} />
          </label>

          <dl className="details-list">
            <div>
              <dt>Arquivo original</dt>
              <dd>{currentItem.name}</dd>
            </div>
            <div>
              <dt>Caminho local</dt>
              <dd>{currentItem.path}</dd>
            </div>
            <div>
              <dt>Extensao / tamanho</dt>
              <dd>
                {currentItem.extension.toUpperCase()} / {currentItem.sizeMb.toFixed(2)} MB
              </dd>
            </div>
            <div>
              <dt>Adicionado</dt>
              <dd>{dateFormatter.format(new Date(currentItem.addedAt))}</dd>
            </div>
            <div>
              <dt>Atualizado</dt>
              <dd>{dateFormatter.format(new Date(currentItem.lastMetadataUpdateAt))}</dd>
            </div>
            <div>
              <dt>Status do arquivo</dt>
              <dd>{currentItem.fileStatus === 'found' ? 'Encontrado' : 'Ausente ou movido'}</dd>
            </div>
          </dl>

          <div className="details-actions">
            <button className="primary-button full-button" type="button" onClick={handleSave} disabled={isBusy}>
              Salvar metadados
            </button>
            {currentItem.fileStatus === 'missing' ? (
              <button className="secondary-button full-button" type="button" onClick={() => onRelink(currentItem.id)}>
                Localizar arquivo novamente
              </button>
            ) : null}
            <button className="danger-button full-button" type="button" onClick={() => onRemove(currentItem.id)}>
              Remover da biblioteca
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
