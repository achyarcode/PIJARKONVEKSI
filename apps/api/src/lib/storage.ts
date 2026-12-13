import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { isAbsolute, resolve } from 'node:path';
import { env } from '../config/env';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function resolveStorageDir(): string {
  const cwd = process.cwd();
  const normalized = cwd.replace(/\\/g, '/');
  const root = normalized.endsWith('/apps/api') ? resolve(cwd, '../..') : cwd;

  return isAbsolute(env.STORAGE_LOCAL_DIR)
    ? env.STORAGE_LOCAL_DIR
    : resolve(root, env.STORAGE_LOCAL_DIR);
}

export const storageDir = resolveStorageDir();

export function getAllowedMimes(): string[] {
  return env.UPLOAD_ALLOWED_MIME.split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

export function detectImageMime(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(pngSignature)) {
    return 'image/png';
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

export async function saveImage(
  buffer: Buffer,
  detectedMime: string,
): Promise<{ url: string; filename: string }> {
  const extension = MIME_EXTENSIONS[detectedMime] ?? '.bin';
  const filename = `${randomUUID()}${extension}`;

  await mkdir(storageDir, { recursive: true });
  await writeFile(resolve(storageDir, filename), buffer);

  const base = env.PUBLIC_BASE_URL.replace(/\/$/, '');
  return { url: `${base}/uploads/${filename}`, filename };
}
