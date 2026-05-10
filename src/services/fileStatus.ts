import { stat } from 'node:fs/promises';

export interface FileStatusInspection {
  fileStatus: 'found' | 'missing';
  sizeMb?: number;
  lastFileCheckAt: string;
  missingSince?: string;
}

export async function inspectFileStatus(filePath: string, previousMissingSince?: string): Promise<FileStatusInspection> {
  const lastFileCheckAt = new Date().toISOString();

  try {
    const fileStats = await stat(filePath);
    return {
      fileStatus: 'found',
      sizeMb: Number((fileStats.size / 1024 / 1024).toFixed(2)),
      lastFileCheckAt,
      missingSince: undefined,
    };
  } catch {
    return {
      fileStatus: 'missing',
      lastFileCheckAt,
      missingSince: previousMissingSince ?? lastFileCheckAt,
    };
  }
}
