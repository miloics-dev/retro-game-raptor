import type { GamepadConnectionState } from '../types/emulator';

interface GamepadStatusPanelProps {
  gamepadState: GamepadConnectionState;
}

export function GamepadStatusPanel({ gamepadState }: GamepadStatusPanelProps) {
  const pressedButtons = gamepadState.buttons.filter((button) => button.pressed);

  return (
    <div className="gamepad-panel">
      <div className="subpanel-heading">
        <p className="section-kicker">Gamepad API</p>
        <span className={gamepadState.connected ? 'mini-status mini-status-on' : 'mini-status'}>{gamepadState.connected ? 'conectado' : 'desconectado'}</span>
      </div>

      <dl className="details-list compact-details">
        <div>
          <dt>Controle</dt>
          <dd>{gamepadState.connected ? gamepadState.id ?? `Gamepad ${gamepadState.index}` : 'Nenhum gamepad detectado'}</dd>
        </div>
        <div>
          <dt>Mapeamento</dt>
          <dd>{gamepadState.mapping || 'Nao informado'}</dd>
        </div>
        <div>
          <dt>Botoes pressionados</dt>
          <dd>{pressedButtons.length > 0 ? pressedButtons.map((button) => button.index).join(', ') : 'Nenhum'}</dd>
        </div>
      </dl>

      <div className="gamepad-buttons">
        {gamepadState.buttons.slice(0, 16).map((button) => (
          <span key={button.index} className={button.pressed ? 'gamepad-button gamepad-button-active' : 'gamepad-button'}>
            {button.index}
          </span>
        ))}
      </div>
    </div>
  );
}
