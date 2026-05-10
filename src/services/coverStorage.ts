import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import type { RomCover } from '../types/emulator';

const coverExtensions = ['.png', '.jpg', '.jpeg', '.webp'] as const;

export function isSupportedCoverExtension(extension: string): boolean {
  return coverExtensions.includes(extension.toLowerCase() as (typeof coverExtensions)[number]);
}

export function mediaTypeForCoverExtension(extension: string): string {
  switch (extension.toLowerCase()) {
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    default:
      return 'application/octet-stream';
  }
}

export async function copyCoverToAppData(sourcePath: string, coverDirectory: string, romId: string): Promise<RomCover> {
  const extension = path.extname(sourcePath).toLowerCase();
  if (!isSupportedCoverExtension(extension)) {
    throw new Error('Formato de capa nao suportado.');
  }

  await mkdir(coverDirectory, { recursive: true });

  const coverId = randomUUID();
  const safeRomId = romId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || 'rom';
  const fileName = `${safeRomId}-${coverId}${extension}`;
  const storedPath = path.resolve(coverDirectory, fileName);

  if (!isPathInside(storedPath, coverDirectory)) {
    throw new Error('Caminho de capa invalido.');
  }

  await copyFile(sourcePath, storedPath);

  return {
    id: coverId,
    originalPath: sourcePath,
    storedPath,
    fileName,
    mediaType: mediaTypeForCoverExtension(extension),
    addedAt: new Date().toISOString(),
  };
}

function isPathInside(targetPath: string, parentPath: string): boolean {
  const relative = path.relative(path.resolve(parentPath), path.resolve(targetPath));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

export async function readCoverDataUrl(cover: RomCover): Promise<RomCover> {
  try {
    const bytes = await readFile(cover.storedPath);
    return {
      ...cover,
      dataUrl: `data:${cover.mediaType};base64,${bytes.toString('base64')}`,
    };
  } catch {
    return {
      ...cover,
      dataUrl: undefined,
    };
  }
}
