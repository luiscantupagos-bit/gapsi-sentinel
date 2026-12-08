/**
 * DATA-001 · Archivos de la carpeta "Sistema Documental Elizagro".
 *
 * - Adjunta el archivo principal de cada versión al documento correspondiente.
 * - Si hay varias Rev de un mismo código: la de la lista maestra es la vigente;
 *   las anteriores entran como versiones OBSOLETAS.
 * - Excluye: _temp, Respaldo versiones previas, Firmas SGC y .osts/.yaml/.json/.zip.
 * - Reporta documentos sin archivo y archivos sin documento.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { ORG_ID, SRC_SISTEMA_DOCUMENTAL_DIR } from '../config';
import { prisma } from '../lib/prisma';
import { Report, detUuid, norm } from '../lib/util';
import { findSourceFile } from '../lib/sources';
import { saveLocalFile } from '../lib/storage';
import { normalizeRevision, parseCode, type ParsedDoc } from './documents';

const EXCLUDE_DIRS = ['_temp', 'respaldo versiones previas', 'firmas sgc'];
const EXCLUDE_EXT = ['.osts', '.yaml', '.yml', '.json', '.zip'];

interface FoundFile {
  full: string;
  name: string;
}

function walk(dir: string, acc: FoundFile[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const full = path.join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      if (EXCLUDE_DIRS.includes(norm(name))) continue;
      walk(full, acc);
    } else {
      const ext = path.extname(name).toLowerCase();
      if (EXCLUDE_EXT.includes(ext)) continue;
      if (name.startsWith('~$')) continue; // locks de Office
      acc.push({ full, name });
    }
  }
}

/** Localiza la carpeta del sistema documental bajo ELIZAGRO_SRC. */
function locateDir(): string | undefined {
  // Primero como carpeta directa; findSourceFile busca archivos, así que
  // resolvemos el directorio recorriendo ELIZAGRO_SRC.
  const probe = findSourceFile(`${SRC_SISTEMA_DOCUMENTAL_DIR}/.keep`);
  if (probe) return path.dirname(probe);
  // Fallback: buscar un subdirectorio cuyo nombre normalizado coincida.
  const root = process.env.ELIZAGRO_SRC!;
  const stack = [root];
  const target = norm(SRC_SISTEMA_DOCUMENTAL_DIR);
  while (stack.length) {
    const dir = stack.pop()!;
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      continue;
    }
    for (const name of entries) {
      const full = path.join(dir, name);
      try {
        if (statSync(full).isDirectory()) {
          if (norm(name) === target) return full;
          stack.push(full);
        }
      } catch {
        /* ignore */
      }
    }
  }
  return undefined;
}

/** Extrae el código ELIZAGRO del nombre de archivo, si aparece. */
function codeFromName(name: string, codes: string[]): string | undefined {
  const n = norm(name);
  for (const code of codes) {
    if (n.includes(norm(code))) return code;
  }
  return undefined;
}

function revFromName(name: string): string {
  const m = /rev\s*\.?\s*(\d+)/i.exec(name);
  return normalizeRevision(m ? m[1] : undefined);
}

export interface FileReport {
  attached: number;
  obsoleteVersions: number;
  docsWithoutFile: string[];
  filesWithoutDoc: string[];
}

/** Adjunta archivos a las versiones. `docs` = documentos ya parseados. */
export async function importFiles(docs: ParsedDoc[], report: Report): Promise<FileReport> {
  const db = prisma();
  const result: FileReport = {
    attached: 0,
    obsoleteVersions: 0,
    docsWithoutFile: [],
    filesWithoutDoc: [],
  };
  const dir = locateDir();
  if (!dir) {
    report.warn(
      `Carpeta "${SRC_SISTEMA_DOCUMENTAL_DIR}" no encontrada bajo ELIZAGRO_SRC: documentos sin archivo adjunto.`,
    );
    result.docsWithoutFile = docs.filter((d) => d.origin === 'internal').map((d) => d.code);
    return result;
  }

  const files: FoundFile[] = [];
  walk(dir, files);

  const codes = docs.map((d) => d.code);
  const currentRevByCode = new Map(docs.map((d) => [d.code, d.revisionLabel]));
  const matchedCodes = new Set<string>();

  for (const f of files) {
    const code = codeFromName(f.name, codes);
    if (!code) {
      result.filesWithoutDoc.push(f.name);
      continue;
    }
    matchedCodes.add(code);
    const rev = revFromName(f.name);
    const docId = detUuid('document', ORG_ID, code);
    const isCurrent = rev === (currentRevByCode.get(code) ?? rev);
    const verId = isCurrent
      ? detUuid('docver', ORG_ID, code, currentRevByCode.get(code) ?? rev)
      : detUuid('docver', ORG_ID, code, rev);

    // Versión obsoleta si la Rev del archivo no es la vigente.
    if (!isCurrent) {
      const existingVer = await db.documentVersion.findUnique({ where: { id: verId } });
      if (!existingVer) {
        await db.documentVersion.create({
          data: {
            id: verId,
            organizationId: ORG_ID,
            documentId: docId,
            label: rev,
            status: 'obsolete',
            isCurrent: false,
          },
        });
        result.obsoleteVersions += 1;
        report.bump('created', 'document_versions');
      }
    }

    // Adjuntar archivo principal (idempotente por id determinista del DocumentFile).
    const data = readFileSync(f.full);
    const saved = saveLocalFile({
      organizationId: ORG_ID,
      versionId: verId,
      originalName: f.name,
      data,
    });
    const fileId = detUuid('docfile', ORG_ID, verId, 'main');
    const existingFile = await db.documentFile.findUnique({ where: { id: fileId } });
    await db.documentFile.upsert({
      where: { id: fileId },
      update: {
        originalName: f.name,
        storedName: saved.storedName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        extension: saved.extension,
        storageKey: saved.storageKey,
        checksum: saved.checksum,
      },
      create: {
        id: fileId,
        organizationId: ORG_ID,
        documentVersionId: verId,
        kind: 'main',
        originalName: f.name,
        storedName: saved.storedName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        extension: saved.extension,
        storageKey: saved.storageKey,
        checksum: saved.checksum,
      },
    });
    report.bump(existingFile ? 'updated' : 'created', 'document_files');
    result.attached += 1;
  }

  result.docsWithoutFile = docs
    .filter((d) => d.origin === 'internal' && !matchedCodes.has(d.code))
    .map((d) => d.code);

  return result;
}
