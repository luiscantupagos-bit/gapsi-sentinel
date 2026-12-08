/**
 * DATA-001 · Documentos desde la Lista maestra (FO-CAL-01.1).
 *
 * N1..N5 → documentos internos; hoja Externos → external/origin external;
 * hoja Registros electrónicos → form/origin internal.
 * Cada documento recibe su versión vigente (label = revisión de la lista maestra).
 * Se respeta el código REAL de ELIZAGRO y se ajusta document_code_counters.
 */
import {
  COL,
  EXPECTED,
  MASTER_SHEETS,
  ORG_ID,
  SHEET_EXTERNOS,
  SHEET_REGISTROS_ELECTRONICOS,
  SRC_LISTA_MAESTRA,
  TYPE_MAP,
  fixPuesto,
  mapStatus,
} from '../config';
import { prisma } from '../lib/prisma';
import { Report, clean, detUuid, discardName, norm } from '../lib/util';
import { findSourceFile, pick, readWorkbook, type SheetTable } from '../lib/sources';
import { ensureUserForPuesto } from './org';

export interface ParsedDoc {
  code: string;
  title: string;
  documentType: string;
  origin: 'internal' | 'external';
  status: string;
  ownerPuesto?: string;
  area?: string;
  revisionLabel: string;
  issuedAt?: string;
  nextReviewAt?: string;
  level: string;
}

/** dd/mm/yyyy | yyyy-mm-dd | Date-ISO → yyyy-mm-dd (o undefined). */
export function parseDate(raw: string | undefined): string | undefined {
  const s = clean(raw);
  if (!s) return undefined;
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/.exec(s);
  if (m) {
    const d = m[1]!.padStart(2, '0');
    const mo = m[2]!.padStart(2, '0');
    let y = m[3]!;
    if (y.length === 2) y = `20${y}`;
    return `${y}-${mo}-${d}`;
  }
  return undefined;
}

/** Deriva el document_type a partir del texto de "Tipo" o del tipo por defecto de la hoja. */
function resolveType(tipoText: string | undefined, defaultType: string): string {
  const t = norm(tipoText ?? '');
  if (!t) return defaultType;
  for (const [key, val] of Object.entries(TYPE_MAP)) {
    if (t.includes(key)) return val;
  }
  return defaultType;
}

/** Convierte una tabla de hoja a ParsedDoc[]. */
function rowsToDocs(
  table: SheetTable,
  opts: { level: string; defaultType: string; forceOrigin?: 'external'; forceType?: string },
): ParsedDoc[] {
  const out: ParsedDoc[] = [];
  for (const row of table.rows) {
    const code = pick(row, COL.codigo);
    const title = pick(row, COL.titulo);
    if (!code && !title) continue; // fila vacía/encabezado de sección
    const tipoText = pick(row, COL.tipo);
    const documentType = opts.forceType ?? resolveType(tipoText, opts.defaultType);
    const origin = opts.forceOrigin ?? 'internal';
    const ownerRaw = pick(row, COL.responsable);
    const ownerPuesto = fixPuesto(ownerRaw);
    // La lista maestra NO debería traer nombres de persona en "responsable";
    // si el texto no parece puesto, se descarta para la verificación.
    if (ownerRaw && !ownerPuesto) discardName(ownerRaw);
    out.push({
      code: (code ?? title ?? '').toString().trim(),
      title: (title ?? code ?? '').toString().trim(),
      documentType,
      origin,
      status: mapStatus(pick(row, COL.estatus)),
      ownerPuesto,
      area: pick(row, COL.area),
      revisionLabel: normalizeRevision(pick(row, COL.revision)),
      issuedAt: parseDate(pick(row, COL.emision)),
      nextReviewAt: parseDate(pick(row, COL.proximaRevision)),
      level: opts.level,
    });
  }
  return out;
}

/** "02" | "2" | "Rev 2" → "Rev02"; vacío → "Rev00". */
export function normalizeRevision(raw: string | undefined): string {
  const s = clean(raw);
  if (!s) return 'Rev00';
  const m = /(\d+)/.exec(s);
  const n = m?.[1] ?? '0';
  return `Rev${n.padStart(2, '0')}`;
}

export interface ParseResult {
  docs: ParsedDoc[];
  counts: { internos: number; externos: number; registrosElectronicos: number };
  perSheet: Record<string, number>;
}

export async function parseListaMaestra(): Promise<ParseResult> {
  const file = findSourceFile(SRC_LISTA_MAESTRA);
  if (!file) throw new Error(`No se encontró la fuente: ${SRC_LISTA_MAESTRA}`);
  const tables = await readWorkbook(file);
  const bySheet = new Map<string, SheetTable>();
  for (const t of tables) bySheet.set(norm(t.sheet), t);

  const docs: ParsedDoc[] = [];
  const perSheet: Record<string, number> = {};
  let internos = 0;

  for (const def of MASTER_SHEETS) {
    const table = bySheet.get(norm(def.sheet));
    if (!table) {
      perSheet[def.sheet] = 0;
      continue;
    }
    const parsed = rowsToDocs(table, { level: def.level, defaultType: def.defaultType });
    perSheet[def.sheet] = parsed.length;
    internos += parsed.length;
    docs.push(...parsed);
  }

  const extTable = bySheet.get(norm(SHEET_EXTERNOS));
  const extDocs = extTable
    ? rowsToDocs(extTable, {
        level: 'EXT',
        defaultType: 'external',
        forceOrigin: 'external',
        forceType: 'external',
      })
    : [];
  perSheet[SHEET_EXTERNOS] = extDocs.length;
  docs.push(...extDocs);

  const regTable = bySheet.get(norm(SHEET_REGISTROS_ELECTRONICOS));
  const regDocs = regTable
    ? rowsToDocs(regTable, { level: 'REG', defaultType: 'form', forceType: 'form' })
    : [];
  perSheet[SHEET_REGISTROS_ELECTRONICOS] = regDocs.length;
  docs.push(...regDocs);

  return {
    docs,
    counts: {
      internos,
      externos: extDocs.length,
      registrosElectronicos: regDocs.length,
    },
    perSheet,
  };
}

/** Parsea un código real ELIZAGRO en (prefijo, área, consecutivo). */
export function parseCode(code: string): { prefix: string; area: string; seq: number } | null {
  const m = /^([A-Za-zÁÉÍÓÚÑ]+)-([A-Za-z0-9ÁÉÍÓÚÑ]+)-0*(\d+)/.exec(code.trim());
  if (!m) return null;
  return { prefix: m[1]!.toUpperCase(), area: m[2]!.toUpperCase(), seq: Number(m[3]) };
}

function versionStatusFor(docStatus: string): string {
  if (docStatus === 'effective') return 'published';
  if (docStatus === 'obsolete') return 'obsolete';
  return 'draft';
}

/** Inserta/actualiza un documento + su versión vigente. Idempotente. */
export async function upsertDocument(doc: ParsedDoc, report: Report): Promise<string> {
  const db = prisma();
  const responsibleUserId = doc.ownerPuesto
    ? await ensureUserForPuesto(doc.ownerPuesto, report)
    : undefined;

  const docId = detUuid('document', ORG_ID, doc.code);
  const existing = await db.document.findUnique({
    where: { organizationId_code: { organizationId: ORG_ID, code: doc.code } },
  });

  await db.document.upsert({
    where: { organizationId_code: { organizationId: ORG_ID, code: doc.code } },
    update: {
      title: doc.title,
      documentType: doc.documentType,
      origin: doc.origin,
      status: doc.status,
      ownerArea: doc.area,
      responsibleUserId,
      currentVersionLabel: doc.revisionLabel,
      issuedAt: doc.issuedAt ? new Date(doc.issuedAt) : null,
      effectiveAt: doc.status === 'effective' && doc.issuedAt ? new Date(doc.issuedAt) : null,
      nextReviewAt: doc.nextReviewAt ? new Date(doc.nextReviewAt) : null,
    },
    create: {
      id: docId,
      organizationId: ORG_ID,
      code: doc.code,
      title: doc.title,
      documentType: doc.documentType,
      origin: doc.origin,
      status: doc.status,
      ownerArea: doc.area,
      responsibleUserId,
      confidentiality: 'internal',
      currentVersionLabel: doc.revisionLabel,
      issuedAt: doc.issuedAt ? new Date(doc.issuedAt) : null,
      effectiveAt: doc.status === 'effective' && doc.issuedAt ? new Date(doc.issuedAt) : null,
      nextReviewAt: doc.nextReviewAt ? new Date(doc.nextReviewAt) : null,
    },
  });
  report.bump(existing ? 'updated' : 'created', 'documents');

  // Versión vigente.
  const verId = detUuid('docver', ORG_ID, doc.code, doc.revisionLabel);
  const verStatus = versionStatusFor(doc.status);
  const existingVer = await db.documentVersion.findUnique({ where: { id: verId } });
  await db.documentVersion.upsert({
    where: { id: verId },
    update: {
      label: doc.revisionLabel,
      status: verStatus,
      isCurrent: true,
      publishedAt: doc.status === 'effective' && doc.issuedAt ? new Date(doc.issuedAt) : null,
    },
    create: {
      id: verId,
      organizationId: ORG_ID,
      documentId: docId,
      label: doc.revisionLabel,
      status: verStatus,
      isCurrent: true,
      author: responsibleUserId ?? null,
      publishedAt: doc.status === 'effective' && doc.issuedAt ? new Date(doc.issuedAt) : null,
    },
  });
  report.bump(existingVer ? 'updated' : 'created', 'document_versions');

  // Ajuste de contador de código para no chocar con códigos nuevos.
  const parsed = parseCode(doc.code);
  if (parsed) {
    const key = {
      organizationId_codePrefix_areaCode: {
        organizationId: ORG_ID,
        codePrefix: parsed.prefix,
        areaCode: parsed.area,
      },
    };
    const cur = await db.documentCodeCounter.findUnique({ where: key });
    const next = Math.max(cur?.lastSeq ?? 0, parsed.seq);
    await db.documentCodeCounter.upsert({
      where: key,
      update: { lastSeq: next },
      create: {
        organizationId: ORG_ID,
        codePrefix: parsed.prefix,
        areaCode: parsed.area,
        lastSeq: next,
      },
    });
  }

  return docId;
}

export async function importDocuments(report: Report): Promise<ParseResult> {
  const parsed = await parseListaMaestra();
  for (const doc of parsed.docs) {
    if (!doc.code) {
      report.warn(`Documento sin código (título="${doc.title}") omitido.`);
      report.bump('skipped', 'documents');
      continue;
    }
    await upsertDocument(doc, report);
  }
  // Avisos de desviación vs esperado.
  if (parsed.counts.internos !== EXPECTED.internos)
    report.warn(`Internos: ${parsed.counts.internos} (esperado ${EXPECTED.internos}).`);
  if (parsed.counts.externos !== EXPECTED.externos)
    report.warn(`Externos: ${parsed.counts.externos} (esperado ${EXPECTED.externos}).`);
  if (parsed.counts.registrosElectronicos !== EXPECTED.registrosElectronicos)
    report.warn(
      `Registros electrónicos: ${parsed.counts.registrosElectronicos} (esperado ${EXPECTED.registrosElectronicos}).`,
    );
  return parsed;
}
