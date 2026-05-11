import { useState } from 'react';
import { GamepadStatusPanel } from './GamepadStatusPanel';
import { InputMonitor } from './InputMonitor';
import { KeyboardMappingPanel } from './KeyboardMappingPanel';
import type {
  AppSettings,
  AppSettingsUpdate,
  DisplayAspectRatio,
  DisplayFilter,
  DisplayScale,
  GamepadConnectionState,
  InputState,
  VirtualButton,
} from '../types/emulator';

interface SettingsPanelProps {
  settings: AppSettings;
  inputState: InputState;
  gamepadState: GamepadConnectionState;
  captureButton: VirtualButton | null;
  mappingConflict: string | null;
  onStartCapture: (button: VirtualButton | null) => void;
  onUpdateSettings: (updates: AppSettingsUpdate, showSuccess?: boolean) => Promise<void>;
  onResetInputMapping: () => Promise<void>;
  onExport: () => Promise<void>;
  onImport: () => Promise<void>;
}

type SettingsTab = 'general' | 'controls' | 'display' | 'data' | 'about';

const tabs: Array<{ id: SettingsTab; label: string }> = [
  { id: 'general', label: 'Geral' },
  { id: 'controls', label: 'Controles' },
  { id: 'display', label: 'Tela' },
  { id: 'data', label: 'Dados' },
  { id: 'about', label: 'Sobre' },
];

const displayScales: DisplayScale[] = ['auto', '1x', '2x', '3x', '4x'];
const aspectRatios: DisplayAspectRatio[] = ['original', 'fit', 'stretch'];
const displayFilters: DisplayFilter[] = ['pixel-perfect', 'smooth'];

export function SettingsPanel({
  settings,
  inputState,
  gamepadState,
  captureButton,
  mappingConflict,
  onStartCapture,
  onUpdateSettings,
  onResetInputMapping,
  onExport,
  onImport,
}: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [isOpen, setIsOpen] = useState(false);

  function updateSettings(updates: AppSettingsUpdate): void {
    void onUpdateSettings(updates);
  }

  return (
    <section className={`panel settings-panel ${isOpen ? 'collapsible-panel-open' : ''}`} aria-labelledby="settings-title">
      <button className="collapsible-card-toggle" type="button" aria-expanded={isOpen} onClick={() => setIsOpen((current) => !current)}>
        <h2 id="settings-title">Configuracoes</h2>
        <span className="collapsible-chevron" aria-hidden="true" />
      </button>

      <div className="collapsible-content" hidden={!isOpen}>
        <div className="settings-tabs" role="tablist" aria-label="Configuracoes do RetroGameRaptor">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={activeTab === tab.id ? 'settings-tab active' : 'settings-tab'}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'general' ? (
          <div className="settings-section" role="tabpanel">
            <label className="setting-toggle">
              <input type="checkbox" checked readOnly />
              <span>Tema BlackRaptor Dark fixo</span>
            </label>
            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.general.startWithLastSelectedRom}
                onChange={(event) => updateSettings({ general: { startWithLastSelectedRom: event.target.checked } })}
              />
              <span>Iniciar com a ultima ROM selecionada</span>
            </label>
            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.general.confirmBeforeRemove}
                onChange={(event) => updateSettings({ general: { confirmBeforeRemove: event.target.checked } })}
              />
              <span>Confirmar antes de remover da biblioteca</span>
            </label>
            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.general.showFullPaths}
                onChange={(event) => updateSettings({ general: { showFullPaths: event.target.checked } })}
              />
              <span>Mostrar caminhos completos nos cards</span>
            </label>
            <p className="settings-note inline-note">Essas opcoes controlam organizacao local e preferencias do player experimental.</p>
          </div>
        ) : null}

        {activeTab === 'controls' ? (
          <div className="settings-section" role="tabpanel">
            <KeyboardMappingPanel
              mapping={settings.inputMapping}
              captureButton={captureButton}
              mappingConflict={mappingConflict}
              onStartCapture={onStartCapture}
              onResetInputMapping={onResetInputMapping}
            />
            <InputMonitor inputState={inputState} />
            <GamepadStatusPanel gamepadState={gamepadState} />
          </div>
        ) : null}

        {activeTab === 'display' ? (
          <div className="settings-section" role="tabpanel">
            <label className="field">
              <span>Escala visual</span>
              <select value={settings.display.scale} onChange={(event) => updateSettings({ display: { scale: event.target.value as DisplayScale } })}>
                {displayScales.map((scale) => (
                  <option key={scale} value={scale}>
                    {scale === 'auto' ? 'Auto' : scale}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Aspect ratio</span>
              <select
                value={settings.display.aspectRatio}
                onChange={(event) => updateSettings({ display: { aspectRatio: event.target.value as DisplayAspectRatio } })}
              >
                {aspectRatios.map((ratio) => (
                  <option key={ratio} value={ratio}>
                    {ratio}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Filtro visual</span>
              <select value={settings.display.filter} onChange={(event) => updateSettings({ display: { filter: event.target.value as DisplayFilter } })}>
                {displayFilters.map((filter) => (
                  <option key={filter} value={filter}>
                    {filter === 'pixel-perfect' ? 'Pixel Perfect' : 'Smooth'}
                  </option>
                ))}
              </select>
            </label>
            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.display.showInfoOverlay}
                onChange={(event) => updateSettings({ display: { showInfoOverlay: event.target.checked } })}
              />
              <span>Mostrar overlay de informacoes</span>
            </label>
            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.audio.enabled && !settings.audio.muted}
                onChange={(event) => updateSettings({ audio: { enabled: event.target.checked, muted: !event.target.checked } })}
              />
              <span>Audio experimental do core</span>
            </label>
            <p className="settings-note inline-note">F11 alterna tela cheia pela bridge segura do Electron.</p>
          </div>
        ) : null}

        {activeTab === 'data' ? (
          <div className="settings-section" role="tabpanel">
            <dl className="details-list settings-list">
              <div>
                <dt>Diretorio de dados</dt>
                <dd>{settings.dataDirectory || 'Disponivel no app Electron'}</dd>
              </div>
              <div>
                <dt>Arquivo da biblioteca</dt>
                <dd>{settings.storageFile || 'Aguardando bridge Electron'}</dd>
              </div>
              <div>
                <dt>Arquivo de configuracoes</dt>
                <dd>{settings.settingsFile || 'Aguardando bridge Electron'}</dd>
              </div>
              <div>
                <dt>Capas locais</dt>
                <dd>{settings.coverDirectory || 'Aguardando bridge Electron'}</dd>
              </div>
            </dl>
            <div className="settings-actions">
              <button className="secondary-button full-button" type="button" onClick={onExport}>
                Exportar biblioteca JSON
              </button>
              <button className="secondary-button full-button" type="button" onClick={onImport}>
                Importar biblioteca JSON
              </button>
            </div>
            <p className="settings-note">O app registra referencias e metadados locais. Ele nao copia ROMs e nao inclui jogos, BIOS, firmware ou links.</p>
          </div>
        ) : null}

        {activeTab === 'about' ? (
          <div className="settings-section" role="tabpanel">
            <dl className="details-list settings-list">
              <div>
                <dt>Status</dt>
                <dd>Fase 4 - Core experimental Game Boy/Game Boy Color</dd>
              </div>
              <div>
                <dt>Emulacao</dt>
                <dd>Experimental para .gb e .gbc</dd>
              </div>
              <div>
                <dt>Core carregado</dt>
                <dd>WasmBoy sob demanda</dd>
              </div>
              <div>
                <dt>Proxima fase</dt>
                <dd>Saves, audio refinado, overlay de desempenho e compatibilidade</dd>
              </div>
            </dl>
            <p className="settings-note">RetroGameRaptor permanece dev-only nesta fase, sem instalador, release ou conteudo protegido.</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
