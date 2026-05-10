export type InputAction = 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'start' | 'select';

export interface InputBinding {
  action: InputAction;
  keyboardKey: string;
}

export interface InputProfile {
  id: string;
  name: string;
  bindings: InputBinding[];
}

export const defaultKeyboardProfile: InputProfile = {
  id: 'keyboard-default',
  name: 'Keyboard Default',
  bindings: [
    { action: 'up', keyboardKey: 'ArrowUp' },
    { action: 'down', keyboardKey: 'ArrowDown' },
    { action: 'left', keyboardKey: 'ArrowLeft' },
    { action: 'right', keyboardKey: 'ArrowRight' },
    { action: 'a', keyboardKey: 'KeyZ' },
    { action: 'b', keyboardKey: 'KeyX' },
    { action: 'start', keyboardKey: 'Enter' },
    { action: 'select', keyboardKey: 'ShiftRight' },
  ],
};

export function resolveInputProfile(): InputProfile {
  // Fase futura: carregar preferencias locais e perfis de gamepad.
  return defaultKeyboardProfile;
}
