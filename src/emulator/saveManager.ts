import type { RomMetadata } from '../types/emulator';

export interface SaveSlot {
  id: string;
  romPath: string;
  createdAt: string;
  label: string;
}

export interface SaveWriteRequest {
  rom: RomMetadata;
  slotId: string;
  payload: Uint8Array;
}

export async function listSaveSlots(_romPath: string): Promise<SaveSlot[]> {
  // Fase futura: listar Save RAM e save states em diretorio controlado pelo app.
  return [];
}

export async function writeSaveData(_request: SaveWriteRequest): Promise<void> {
  // Fase futura: persistir dados gerados por core real. A Fase 2 nao escreve saves.
  throw new Error('Save writing is not implemented in Phase 2.');
}
