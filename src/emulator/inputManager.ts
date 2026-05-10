import type { InputBinding, InputMapping, InputState, VirtualButton } from '../types/emulator';
import { createDefaultInputMapping, virtualButtons } from '../services/settingsStorage';

export function createEmptyInputState(): InputState {
  return {
    buttons: virtualButtons.reduce(
      (state, button) => ({
        ...state,
        [button]: false,
      }),
      {} as InputState['buttons'],
    ),
  };
}

export function pressVirtualButton(state: InputState, button: VirtualButton, keyboardCode?: string): InputState {
  return {
    buttons: {
      ...state.buttons,
      [button]: true,
    },
    lastEvent: {
      button,
      pressed: true,
      keyboardCode,
      at: new Date().toISOString(),
    },
  };
}

export function releaseVirtualButton(state: InputState, button: VirtualButton, keyboardCode?: string): InputState {
  return {
    buttons: {
      ...state.buttons,
      [button]: false,
    },
    lastEvent: {
      button,
      pressed: false,
      keyboardCode,
      at: new Date().toISOString(),
    },
  };
}

export function resetInputState(): InputState {
  return createEmptyInputState();
}

export function resolveButtonFromKeyboardCode(mapping: InputMapping, keyboardCode: string): VirtualButton | null {
  return mapping.bindings.find((binding) => binding.keyboardCode === keyboardCode)?.button ?? null;
}

export function updateKeyboardBinding(mapping: InputMapping, button: VirtualButton, keyboardCode: string, keyboardLabel: string): InputMapping {
  const currentByButton = new Map(mapping.bindings.map((binding) => [binding.button, binding]));
  const defaultByButton = new Map(createDefaultInputMapping().bindings.map((binding) => [binding.button, binding]));
  const previousTargetBinding = currentByButton.get(button);
  const nextBinding: InputBinding = {
    button,
    keyboardCode,
    keyboardLabel,
  };

  return {
    updatedAt: new Date().toISOString(),
    bindings: virtualButtons.map((candidate) => {
      if (candidate === button) {
        return nextBinding;
      }

      const current = currentByButton.get(candidate);
      if (current?.keyboardCode === keyboardCode && previousTargetBinding) {
        return {
          button: candidate,
          keyboardCode: previousTargetBinding.keyboardCode,
          keyboardLabel: previousTargetBinding.keyboardLabel,
        };
      }

      return current ?? defaultByButton.get(candidate) ?? nextBinding;
    }),
  };
}

export function findKeyboardConflict(mapping: InputMapping, button: VirtualButton, keyboardCode: string): VirtualButton | null {
  const conflict = mapping.bindings.find((binding) => binding.button !== button && binding.keyboardCode === keyboardCode);
  return conflict?.button ?? null;
}

export function formatKeyboardLabel(event: KeyboardEvent): string {
  if (event.code.startsWith('Key') && event.key.length === 1) {
    return event.key.toUpperCase();
  }

  return event.key || event.code;
}
