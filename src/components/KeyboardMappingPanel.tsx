import { virtualButtonLabels, virtualButtons } from '../services/settingsStorage';
import type { InputMapping, VirtualButton } from '../types/emulator';

interface KeyboardMappingPanelProps {
  mapping: InputMapping;
  captureButton: VirtualButton | null;
  mappingConflict: string | null;
  onStartCapture: (button: VirtualButton | null) => void;
  onResetInputMapping: () => Promise<void>;
}

export function KeyboardMappingPanel({
  mapping,
  captureButton,
  mappingConflict,
  onStartCapture,
  onResetInputMapping,
}: KeyboardMappingPanelProps) {
  return (
    <div className="mapping-panel">
      <div className="subpanel-heading">
        <p className="section-kicker">Keyboard map</p>
        <button className="micro-button" type="button" onClick={onResetInputMapping}>
          Restaurar padrao
        </button>
      </div>

      <div className="mapping-list">
        {virtualButtons.map((button) => {
          const binding = mapping.bindings.find((candidate) => candidate.button === button);
          const isCapturing = captureButton === button;
          return (
            <div key={button} className={`mapping-row ${isCapturing ? 'mapping-row-capturing' : ''}`}>
              <span>{virtualButtonLabels[button]}</span>
              <button className="keycap-button" type="button" onClick={() => onStartCapture(isCapturing ? null : button)}>
                {isCapturing ? 'Pressione uma tecla' : binding?.keyboardLabel ?? 'Sem tecla'}
              </button>
            </div>
          );
        })}
      </div>

      {mappingConflict ? <p className="settings-warning">{mappingConflict}</p> : null}
      {captureButton ? <p className="settings-note compact-note">Pressione Esc para atribuir Escape ou clique no mesmo botao para cancelar.</p> : null}
    </div>
  );
}
