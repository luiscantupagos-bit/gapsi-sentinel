/**
 * DATA-001 · Lectura de fuentes (fuera del repo).
 *
 * - `ELIZAGRO_SRC` apunta a la raíz LOCAL de las fuentes (nunca al repo).
 * - xlsx vía exceljs; docx y zip vía jszip (ambas ya en dependencias).
 * - Sin ejecutar contenido: solo leer buffers y texto.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import { norm } from './util';
import { SKIP_DIRS } from '../config';

export function sourceRoot(): string {
  const root = process.env.ELIZAGRO_SRC;
  if (!root || !root.trim()) {
    throw new Error(
      'ELIZAGRO_SRC no está definido. Apúntalo a la carpeta local de fuentes (fuera del repo).',
    );
  }
  if (!existsSync(root)) {
    throw new Error(`ELIZAGRO_SRC no existe en disco: ${root}`);
  }
  return root;
}

/** Resuelve una ruta relativa a ELIZAGRO_SRC. */
export function srcPath(...parts: string[]): string {
  return path.join(sourceRoot(), ...parts);
}

/** Busca un archivo por nombre bajo ELIZAGRO_SRC (búsqueda recursiva, 1ª coincidencia). */
export function findSourceFile(fileName: string): string | undefined {
  const target = norm(fileName);
  const stack = [sourceRoot()];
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
      let st;
      try {
        st = statSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        if (SKIP_DIRS.includes(norm(name))) continue;
        stack.push(full);
      } else if (norm(name) === target) {
        return full;
      }
    }
  }
  return undefined;
}

export interface SheetTable {
  sheet: string;
  headers: string[];
  headersNorm: string[];
  rows: Array<Record<string, unknown>>; // keyed by normalized header
}

/**
 * Carga un xlsx en exceljs quitando antes los dibujos/medios embebidos.
 *
 * exceljs falla ("Cannot read properties of undefined (reading 'anchors')")
 * al parsear hojas con imágenes/drawings. Aquí reescribimos el zip del xlsx
 * eliminando las partes de dibujo y sus referencias; exceljs ya solo ve datos.
 */
async function loadWorkbookSafe(filePath: string): Promise<ExcelJS.Workbook> {
  const buf = readFileSync(filePath);
  const zip = await JSZip.loadAsync(buf);
  const toRemove: string[] = [];
  zip.forEach((relPath) => {
    if (/xl\/(drawings|media|charts)\//i.test(relPath)) toRemove.push(relPath);
  });
  for (const p of toRemove) zip.remove(p);
  // Quita <drawing>/<legacyDrawing>/<picture> de cada hoja y sus rels de dibujo.
  const sheetPaths: string[] = [];
  zip.forEach((relPath) => {
    if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(relPath)) sheetPaths.push(relPath);
  });
  for (const sp of sheetPaths) {
    const f = zip.file(sp);
    if (!f) continue;
    let xml = await f.async('string');
    xml = xml
      .replace(/<drawing[^>]*\/>/gi, '')
      .replace(/<legacyDrawing[^>]*\/>/gi, '')
      .replace(/<picture[^>]*\/>/gi, '');
    zip.file(sp, xml);
    const relsPath = sp.replace(/worksheets\/(sheet\d+)\.xml$/i, 'worksheets/_rels/$1.xml.rels');
    const relsFile = zip.file(relsPath);
    if (relsFile) {
      let rels = await relsFile.async('string');
      rels = rels.replace(
        /<Relationship\b[^>]*Type="[^"]*\/(?:drawing|vmlDrawing)"[^>]*\/>/gi,
        '',
      );
      zip.file(relsPath, rels);
    }
  }
  const cleaned = await zip.generateAsync({ type: 'nodebuffer' });
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(cleaned);
  return wb;
}

/** Lee un workbook xlsx y devuelve, por hoja, encabezados + filas. */
export async function readWorkbook(filePath: string): Promise<SheetTable[]> {
  const wb = await loadWorkbookSafe(filePath);
  const tables: SheetTable[] = [];
  wb.eachSheet((ws) => {
    const matrix: string[][] = [];
    ws.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        cells[col - 1] = cellText(cell.value);
      });
      matrix.push(cells);
    });
    const headerIdx = detectHeaderRow(matrix);
    if (headerIdx < 0) {
      tables.push({ sheet: ws.name, headers: [], headersNorm: [], rows: [] });
      return;
    }
    const headers = (matrix[headerIdx] ?? []).map((h) => (h ?? '').toString());
    const headersNorm = headers.map((h) => norm(h));
    const rows: Array<Record<string, unknown>> = [];
    for (let r = headerIdx + 1; r < matrix.length; r++) {
      const cells = matrix[r];
      if (!cells || cells.every((c) => !c || !c.trim())) continue;
      const rec: Record<string, unknown> = {};
      headersNorm.forEach((h, i) => {
        if (h) rec[h] = cells[i];
      });
      rows.push(rec);
    }
    tables.push({ sheet: ws.name, headers, headersNorm, rows });
  });
  return tables;
}

/** Elige la fila-encabezado: la de mayor nº de celdas de texto no vacías en las primeras 15. */
function detectHeaderRow(matrix: string[][]): number {
  let best = -1;
  let bestScore = 0;
  const limit = Math.min(matrix.length, 15);
  for (let r = 0; r < limit; r++) {
    const row = matrix[r] ?? [];
    const score = row.filter((c) => c && c.trim().length > 0).length;
    if (score > bestScore) {
      bestScore = score;
      best = r;
    }
  }
  return bestScore >= 2 ? best : matrix.length ? 0 : -1;
}

function cellText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'object') {
    const v = value as { text?: string; result?: unknown; richText?: Array<{ text: string }> };
    if (Array.isArray(v.richText)) return v.richText.map((t) => t.text).join('');
    if (typeof v.text === 'string') return v.text;
    if (v.result !== undefined && v.result !== null) return String(v.result);
    return '';
  }
  return String(value);
}

/** Lee el texto de un .docx como lista de párrafos (sin nombres de estilo). */
export async function readDocxParagraphs(filePath: string): Promise<string[]> {
  const buf = readFileSync(filePath);
  const zip = await JSZip.loadAsync(buf);
  const doc = zip.file('word/document.xml');
  if (!doc) throw new Error(`docx sin word/document.xml: ${filePath}`);
  const xml = await doc.async('string');
  const paras: string[] = [];
  for (const pMatch of xml.split(/<\/w:p>/)) {
    const texts = [...pMatch.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) =>
      decodeXml(m[1] ?? ''),
    );
    const line = texts.join('').replace(/\s+/g, ' ').trim();
    if (line) paras.push(line);
  }
  return paras;
}

export interface ZipEntry {
  name: string;
  isDir: boolean;
  buffer: () => Promise<Buffer>;
}

/** Lista las entradas de un .zip (para "Listas completadas AI-2026-01.zip"). */
export async function readZipEntries(filePath: string): Promise<ZipEntry[]> {
  const buf = readFileSync(filePath);
  const zip = await JSZip.loadAsync(buf);
  const entries: ZipEntry[] = [];
  zip.forEach((relPath, file) => {
    entries.push({
      name: relPath,
      isDir: file.dir,
      buffer: async () => Buffer.from(await file.async('nodebuffer')),
    });
  });
  return entries;
}

function decodeXml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/** Devuelve el valor de la primera columna cuyo encabezado normalizado coincida. */
export function pick(row: Record<string, unknown>, aliases: readonly string[]): string | undefined {
  for (const a of aliases) {
    const v = row[a];
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
  }
  // Coincidencia parcial: encabezado que contenga el alias.
  const keys = Object.keys(row);
  for (const a of aliases) {
    const k = keys.find((key) => key.includes(a) || a.includes(key));
    if (k) {
      const v = row[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
    }
  }
  return undefined;
}
