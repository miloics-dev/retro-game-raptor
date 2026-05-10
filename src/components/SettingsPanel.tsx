import type { AppSettings } from '../types/emulator';

interface SettingsPanelProps {
  settings: AppSettings;
  onExport: () => Promise<void>;
  onImport: () => Promise<void>;
}

export function SettingsPanel({ settings, onExport, onImport }: SettingsPanelProps) {
  return (
    <section className="panel settings-panel" aria-labelledby="settings-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Local config</p>
          <h2 id="settings-title">Configuracoes</h2>
        </div>
      </div>

      <dl className="details-list settings-list">
        <div>
          <dt>Tema</dt>
          <dd>BlackRaptor Dark</dd>
        </div>
        <div>
          <dt>Diretorio de dados</dt>
          <dd>{settings.dataDirectory || 'Disponivel no app Electron'}</dd>
        </div>
        <div>
          <dt>Arquivo da biblioteca</dt>
          <dd>{settings.storageFile || 'Aguardando bridge Electron'}</dd>
        </div>
        <div>
          <dt>Capas locais</dt>
          <dd>{settings.coverDirectory || 'Aguardando bridge Electron'}</dd>
        </div>
      </dl>

      <div className="settings-actions">
        <button className="secondary-button full-button" type="button" onClick={onExport}>
          Exportar JSON
        </button>
        <button className="secondary-button full-button" type="button" onClick={onImport}>
          Importar JSON
        </button>
      </div>

      <p className="settings-note">O app nao copia ROMs e nao inclui jogos, BIOS, firmware ou links de download.</p>
    </section>
  );
}
