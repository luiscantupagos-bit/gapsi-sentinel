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
import { ORG_ID, SKIP_DIRS, SRC_SISTEMA_DOCUMENTAL_DIR } from '../config';
import { prisma } from '../lib/prisma';
import { Report, detUuid, norm } from '../lib/util';
import { findSourceFile } from '../lib/sources';
import { saveLocalFile } from '../lib/storage';
import { normalizeRevision, parseCode, type ParsedDoc } from './documents';

const EXCLUDE_DIRS = [...SKIP_DIRS];
const EXCLUDE_EXT = ['.osts', '.yaml', '.yml', '.json', '.zip', '.ics', '.html', '.csv'];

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

/**
 * Extrae el código ELIZAGRO del nombre de archivo. El nombre SIEMPRE empieza con
 * el código; se exige que el código vaya seguido de fin o espacio para no cruzar
 * ES-CAL-1 con ES-CAL-10. Se prueba el código más largo primero.
 * `codesSorted` debe venir ordenado por longitud normalizada descendente.
 */
function codeFromName(
  name: string,
  codesSorted: Array<{ code: string; n: string }>,
): string | undefined {
  const n = norm(name);
  for (const { code, n: cn } of codesSorted) {
    if (n === cn || n.startsWith(`${cn} `)) return code;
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

/** Penaliza nombres de trabajo y premia solape con el título del documento. */
function scoreCandidate(name: string, docTitle: string): number {
  const n = norm(name);
  let score = 0;
  if (name.startsWith('~$')) score += 1000;
  if (/\btmp\b/.test(n)) score += 500;
  if (/borrador/.test(n)) score += 200;
  if (/\banexo\b|mapa de procesos/.test(n)) score += 50;
  const titleTokens = new Set(norm(docTitle).split(' ').filter((t) => t.length >= 4));
  const nameTokens = new Set(n.split(' ').filter((t) => t.length >= 4));
  let overlap = 0;
  for (const t of titleTokens) if (nameTokens.has(t)) overlap += 1;
  score -= overlap * 5;
  score += n.length * 0.01; // desempate: nombre más corto
  return score;
}

const EXT_OK = new Set(['pdf', 'docx', 'doc', 'xlsx', 'xls', 'pptx', 'png', 'jpg', 'jpeg']);

interface Group {
  code: string;
  rev: string;
  isCurrent: boolean;
  verId: string;
  docId: string;
  files: FoundFile[];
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

  // Solo documentos internos tienen archivo; código más largo primero evita
  // cruces (ES-CAL-1 vs ES-CAL-10).
  const internal = docs.filter((d) => d.origin === 'internal');
  const codesSorted = internal
    .map((d) => ({ code: d.code, n: norm(d.code) }))
    .sort((a, b) => b.n.length - a.n.length);
  const titleByCode = new Map(internal.map((d) => [d.code, d.title]));
  const currentRevByCode = new Map(docs.map((d) => [d.code, d.revisionLabel]));
  const matchedCodes = new Set<string>();

  // 1) Agrupar archivos por (código, revisión).
  const groups = new Map<string, Group>();
  for (const f of files) {
    if (!EXT_OK.has(path.extname(f.name).replace('.', '').toLowerCase())) {
      result.filesWithoutDoc.push(f.name);
      continue;
    }
    const code = codeFromName(f.name, codesSorted);
    if (!code) {
      result.filesWithoutDoc.push(f.name);
      continue;
    }
    matchedCodes.add(code);
    const rev = revFromName(f.name);
    const currentRev = currentRevByCode.get(code) ?? rev;
    const isCurrent = rev === currentRev;
    const verLabel = isCurrent ? currentRev : rev;
    const key = `${code}__${verLabel}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        code,
        rev: verLabel,
        isCurrent,
        verId: detUuid('docver', ORG_ID, code, verLabel),
        docId: detUuid('document', ORG_ID, code),
        files: [],
      };
      groups.set(key, g);
    }
    g.files.push(f);
  }

  // 2) Por grupo: crea versión obsoleta si aplica; adjunta el mejor como `main`
  //    y el resto como `attachment` (nada se pierde).
  for (const g of groups.values()) {
    if (!g.isCurrent) {
      const existingVer = await db.documentVersion.findUnique({ where: { id: g.verId } });
      if (!existingVer) {
        await db.documentVersion.create({
          data: {
            id: g.verId,
            organizationId: ORG_ID,
            documentId: g.docId,
            label: g.rev,
            status: 'obsolete',
            isCurrent: false,
          },
        });
        result.obsoleteVersions += 1;
        report.bump('created', 'document_versions');
      }
    }

    const title = titleByCode.get(g.code) ?? g.code;
    const ordered = [...g.files].sort(
      (a, b) => scoreCandidate(a.name, title) - scoreCandidate(b.name, title),
    );

    for (let i = 0; i < ordered.length; i++) {
      const f = ordered[i]!;
      const isMain = i === 0;
      const suffix = isMain ? undefined : `att${String(i).padStart(2, '0')}`;
      const fileId = isMain
        ? detUuid('docfile', ORG_ID, g.verId, 'main')
        : detUuid('docfile', ORG_ID, g.verId, 'att', norm(f.name));
      const data = readFileSync(f.full);
      const saved = saveLocalFile({
        organizationId: ORG_ID,
        versionId: g.verId,
        originalName: f.name,
        data,
        suffix,
      });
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
          kind: isMain ? 'main' : 'attachment',
        },
        create: {
          id: fileId,
          organizationId: ORG_ID,
          documentVersionId: g.verId,
          kind: isMain ? 'main' : 'attachment',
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
      if (isMain) result.attached += 1;
    }
  }

  result.docsWithoutFile = internal
    .filter((d) => !matchedCodes.has(d.code))
    .map((d) => d.code);

  return result;
}
