import type { GamepadConnectionState } from '../types/emulator';

export function readGamepadConnectionState(): GamepadConnectionState {
  const emptyState: GamepadConnectionState = {
    connected: false,
    buttons: [],
    axes: [],
    updatedAt: new Date().toISOString(),
  };

  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return emptyState;
  }

  const gamepads = navigator.getGamepads();
  const gamepad = Array.from(gamepads).find((candidate): candidate is Gamepad => Boolean(candidate));

  if (!gamepad) {
    return emptyState;
  }

  return {
    connected: true,
    id: gamepad.id,
    index: gamepad.index,
    mapping: gamepad.mapping,
    buttons: gamepad.buttons.map((button, index) => ({
      index,
      pressed: button.pressed,
      value: Number(button.value.toFixed(2)),
    })),
    axes: gamepad.axes.map((axis) => Number(axis.toFixed(2))),
    updatedAt: new Date().toISOString(),
  };
}
