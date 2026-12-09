/**
 * DATA-001 · Guardado LOCAL determinista de archivos documentales.
 *
 * Reutiliza el modelo de `src/server/document-storage.ts` (clave `<org>/<name>`),
 * pero con nombre DETERMINISTA (`<versionId>.<ext>`) para que re-correr el
 * importador sobrescriba el mismo archivo en vez de duplicar. El binario va a
 * DOCUMENTS_STORAGE_DIR (o ./storage/documents), NUNCA al repo.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const EXT_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  doc: 'application/msword',
  xls: 'application/vnd.ms-excel',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

export function baseDir(): string {
  return process.env.DOCUMENTS_STORAGE_DIR ?? path.join(process.cwd(), 'storage', 'documents');
}

export function mimeForExt(ext: string): string {
  return EXT_MIME[ext.toLowerCase()] ?? 'application/octet-stream';
}

export interface SavedFile {
  storedName: string;
  storageKey: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  checksum: string;
}

/**
 * Guarda el buffer bajo `<baseDir>/<org>/<versionId>[-<suffix>].<ext>` (idempotente).
 * `suffix` distingue adjuntos múltiples de una misma versión (main vs attachments).
 */
export function saveLocalFile(input: {
  organizationId: string;
  versionId: string;
  originalName: string;
  data: Buffer;
  suffix?: string;
}): SavedFile {
  const ext = (path.extname(input.originalName).replace('.', '') || 'bin').toLowerCase();
  const base = input.suffix ? `${input.versionId}-${input.suffix}` : input.versionId;
  const storedName = `${base}.${ext}`;
  const storageKey = `${input.organizationId}/${storedName}`;
  const dir = path.join(baseDir(), input.organizationId);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, storedName), input.data);
  return {
    storedName,
    storageKey,
    extension: ext,
    mimeType: mimeForExt(ext),
    sizeBytes: input.data.byteLength,
    checksum: createHash('sha256').update(input.data).digest('hex'),
  };
}
