import { virtualButtonLabels, virtualButtons } from '../services/settingsStorage';
import type { InputState } from '../types/emulator';

interface InputMonitorProps {
  inputState: InputState;
}

export function InputMonitor({ inputState }: InputMonitorProps) {
  return (
    <div className="input-monitor" aria-label="Input Monitor">
      <div className="subpanel-heading">
        <p className="section-kicker">Input Monitor</p>
        <span>{inputState.lastEvent ? `${virtualButtonLabels[inputState.lastEvent.button]} ${inputState.lastEvent.pressed ? 'on' : 'off'}` : 'idle'}</span>
      </div>
      <div className="input-button-grid">
        {virtualButtons.map((button) => (
          <span key={button} className={`input-button ${inputState.buttons[button] ? 'input-button-active' : ''}`}>
            {virtualButtonLabels[button]}
          </span>
        ))}
      </div>
    </div>
  );
}
