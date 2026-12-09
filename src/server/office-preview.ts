/**
 * Previsualización fiel de archivos ofimáticos en el navegador (DATA-001).
 *
 * El objetivo es mostrar el documento lo más parecido al original:
 * - pdf / imagen  → se sirven en línea (visor nativo del navegador).
 * - docx          → se convierte a HTML con mammoth (alta fidelidad) y se sanea.
 * - xlsx          → se renderiza la primera hoja como tabla (acotada).
 * - otros          → solo descarga (doc/xls antiguos, pptx…).
 *
 * Nota: la conversión corre en el servidor (sin exponer el binario como HTML del
 * usuario) y el HTML resultante se sanea con una allowlist mínima.
 */
import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import { getFileForPreview } from '@/server/documents';
import { readDocumentFile } from '@/server/document-storage';

export type OfficePreview =
  | { mode: 'pdf'; name: string; sizeBytes: number }
  | { mode: 'image'; name: string; sizeBytes: number }
  | { mode: 'html'; name: string; sizeBytes: number; html: string; source: 'docx' | 'xlsx' }
  | { mode: 'download'; name: string; sizeBytes: number; ext: string; reason: string };

/** Límite para convertir en servidor; por encima, solo descarga. */
const MAX_PREVIEW_BYTES = 12 * 1024 * 1024;
const XLSX_MAX_ROWS = 200;
const XLSX_MAX_COLS = 30;

/** Saneo mínimo del HTML generado (sin scripts, estilos ni handlers). */
export function sanitizeOfficeHtml(html: string): string {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)\b[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son\w+\s*=\s*'[^']*'/gi, '')
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/(href|src)\s*=\s*"\s*javascript:[^"]*"/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*'\s*javascript:[^']*'/gi, "$1='#'");
}

/** Quita dibujos/medios del xlsx para que exceljs no falle ('anchors'). */
async function stripXlsxDrawings(buf: Buffer): Promise<Buffer> {
  const zip = await JSZip.loadAsync(buf);
  const remove: string[] = [];
  zip.forEach((p) => {
    if (/xl\/(drawings|media|charts)\//i.test(p)) remove.push(p);
  });
  for (const p of remove) zip.remove(p);
  const sheets: string[] = [];
  zip.forEach((p) => {
    if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(p)) sheets.push(p);
  });
  for (const sp of sheets) {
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
  return (await zip.generateAsync({ type: 'nodebuffer' })) as Buffer;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cellToText(value: ExcelJS.CellValue): string {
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

async function xlsxToHtml(buf: Buffer): Promise<string> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await stripXlsxDrawings(buf));
  const parts: string[] = [];
  let shown = 0;
  wb.eachSheet((ws) => {
    if (shown >= 3) return; // primeras 3 hojas con datos
    const rows: string[] = [];
    let rowCount = 0;
    let truncated = false;
    ws.eachRow({ includeEmpty: false }, (row) => {
      if (rowCount >= XLSX_MAX_ROWS) {
        truncated = true;
        return;
      }
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        if (col > XLSX_MAX_COLS) return;
        // Celdas combinadas: muestra el valor solo en la celda maestra (evita repetir).
        const isSlaveMerge = cell.isMerged && cell.master?.address !== cell.address;
        cells[col - 1] = isSlaveMerge ? '' : escapeHtml(cellToText(cell.value));
      });
      if (cells.every((c) => !c)) return;
      const tds = [];
      for (let i = 0; i < Math.min(cells.length, XLSX_MAX_COLS); i++)
        tds.push(`<td>${cells[i] ?? ''}</td>`);
      rows.push(`<tr>${tds.join('')}</tr>`);
      rowCount += 1;
    });
    if (!rows.length) return;
    shown += 1;
    parts.push(
      `<h3 class="sheet-title">${escapeHtml(ws.name)}</h3><div class="table-wrap"><table>${rows.join('')}</table></div>${
        truncated ? `<p class="muted">Hoja truncada a ${XLSX_MAX_ROWS} filas. Descarga el original para verla completa.</p>` : ''
      }`,
    );
  });
  return parts.join('\n') || '<p class="muted">La hoja de cálculo no tiene datos para mostrar.</p>';
}

/** Construye la previsualización de un archivo documental. */
export async function renderOfficePreview(
  organizationId: string,
  fileId: string,
): Promise<OfficePreview> {
  const file = await getFileForPreview(organizationId, fileId);
  const ext = (file.extension || '').toLowerCase();
  const name = file.originalName;
  const sizeBytes = file.sizeBytes;

  if (ext === 'pdf') return { mode: 'pdf', name, sizeBytes };
  if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') return { mode: 'image', name, sizeBytes };

  if ((ext === 'docx' || ext === 'xlsx') && sizeBytes <= MAX_PREVIEW_BYTES) {
    try {
      const buf = await readDocumentFile(organizationId, file.storageKey);
      if (ext === 'docx') {
        const { value } = await mammoth.convertToHtml({ buffer: buf });
        return { mode: 'html', name, sizeBytes, source: 'docx', html: sanitizeOfficeHtml(value) };
      }
      const table = await xlsxToHtml(buf);
      return { mode: 'html', name, sizeBytes, source: 'xlsx', html: sanitizeOfficeHtml(table) };
    } catch {
      return {
        mode: 'download',
        name,
        sizeBytes,
        ext,
        reason: 'No se pudo generar la previsualización; descarga el original.',
      };
    }
  }

  const reason =
    ext === 'pptx'
      ? 'Presentación: descarga el original para verlo con su formato.'
      : ext === 'doc' || ext === 'xls'
        ? 'Formato Office clásico: descarga el original para verlo.'
        : sizeBytes > MAX_PREVIEW_BYTES
          ? 'Archivo grande: descarga el original para verlo.'
          : 'Descarga el original para verlo con su formato.';
  return { mode: 'download', name, sizeBytes, ext, reason };
}
