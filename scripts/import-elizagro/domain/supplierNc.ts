/**
 * DATA-001 · No Conformidades a Proveedores → quality_events.
 *
 * Hojas "Reportes 2026" y "Reportes 2025" (≈112 + 33 = 145). Cada fila = un evento
 * tipo NC a proveedor. Las quejas se clasifican SOLO como calidad o inocuidad
 * (categorías configurables). Proveedor/producto se guardan en BD tal como vienen
 * (nunca se copian al chat).
 */
import { COL_NC, EXPECTED, ORG_ID, SRC_CONCENTRADO_NC } from '../config';
import { prisma } from '../lib/prisma';
import { Report, clean, detUuid, norm } from '../lib/util';
import { findSourceFile, pick, readWorkbook } from '../lib/sources';
import { parseDate } from './documents';

const SHEET_YEARS: Array<{ match: string; year: number; expected: number }> = [
  { match: 'reportes 2026', year: 2026, expected: 112 },
  { match: 'reportes 2025', year: 2025, expected: 33 },
];

/** calidad | inocuidad (default calidad si no se puede determinar). */
function classify(raw: string | undefined): { code: 'CAL' | 'INO'; name: string } {
  const s = norm(raw ?? '');
  if (/inocuidad/.test(s)) return { code: 'INO', name: 'Inocuidad' };
  return { code: 'CAL', name: 'Calidad' };
}

async function ensureCategories(report: Report): Promise<Record<'CAL' | 'INO', string>> {
  const db = prisma();
  const out: Record<'CAL' | 'INO', string> = { CAL: '', INO: '' };
  for (const c of [
    { code: 'CAL' as const, name: 'Calidad' },
    { code: 'INO' as const, name: 'Inocuidad' },
  ]) {
    const id = detUuid('qecat', ORG_ID, c.code);
    out[c.code] = id;
    const existing = await db.qualityEventCategory.findUnique({
      where: { organizationId_code: { organizationId: ORG_ID, code: c.code } },
    });
    await db.qualityEventCategory.upsert({
      where: { organizationId_code: { organizationId: ORG_ID, code: c.code } },
      update: { name: c.name, eventType: 'nonconforming' },
      create: {
        id,
        organizationId: ORG_ID,
        code: c.code,
        name: c.name,
        eventType: 'nonconforming',
      },
    });
    if (!existing) report.bump('created', 'quality_event_categories');
  }
  return out;
}

export interface SupplierNcResult {
  events: number;
  perSheet: Record<string, number>;
}

export async function importSupplierNc(report: Report): Promise<SupplierNcResult> {
  const db = prisma();
  const file = findSourceFile(SRC_CONCENTRADO_NC);
  if (!file) {
    report.warn(`No se encontró el concentrado de NC a proveedores: ${SRC_CONCENTRADO_NC}.`);
    return { events: 0, perSheet: {} };
  }
  const categories = await ensureCategories(report);
  const tables = await readWorkbook(file);
  const perSheet: Record<string, number> = {};
  let total = 0;
  const seqByYear: Record<number, number> = {};

  for (const table of tables) {
    const def = SHEET_YEARS.find((d) => norm(table.sheet).includes(d.match));
    if (!def) continue;
    const year = def.year;
    let count = 0;
    for (const row of table.rows) {
      const descripcion = pick(row, COL_NC.descripcion);
      const proveedor = pick(row, COL_NC.proveedor);
      const reporte = pick(row, COL_NC.reporte);
      if (!descripcion && !proveedor && !reporte) continue;

      seqByYear[year] = (seqByYear[year] ?? 0) + 1;
      const seq = seqByYear[year];
      // Folio estable: usa el nº de reporte si existe; si no, secuencia por año.
      const folio = reporte
        ? `NCP-${year}-${norm(reporte).replace(/\s+/g, '').toUpperCase()}`
        : `NCP-${year}-${String(seq).padStart(4, '0')}`;

      const cat = classify(pick(row, COL_NC.clasificacion));
      const dateStr = parseDate(pick(row, COL_NC.fecha)) ?? `${year}-01-01`;
      const id = detUuid('qevent', ORG_ID, folio);
      const existing = await db.qualityEvent.findUnique({
        where: { organizationId_folio: { organizationId: ORG_ID, folio } },
      });
      await db.qualityEvent.upsert({
        where: { organizationId_folio: { organizationId: ORG_ID, folio } },
        update: {
          eventDate: new Date(dateStr),
          eventType: 'nonconforming',
          categoryId: categories[cat.code],
          title: clean(descripcion)?.slice(0, 180) ?? `NC a proveedor ${folio}`,
          description: clean(descripcion),
          supplierText: clean(proveedor),
          productText: clean(pick(row, COL_NC.producto)),
          lotText: clean(pick(row, COL_NC.lote)),
          area: 'Compras',
        },
        create: {
          id,
          organizationId: ORG_ID,
          folio,
          eventDate: new Date(dateStr),
          eventType: 'nonconforming',
          categoryId: categories[cat.code],
          title: clean(descripcion)?.slice(0, 180) ?? `NC a proveedor ${folio}`,
          description: clean(descripcion),
          severity: 'medium',
          status: 'open',
          supplierText: clean(proveedor),
          productText: clean(pick(row, COL_NC.producto)),
          lotText: clean(pick(row, COL_NC.lote)),
          area: 'Compras',
        },
      });
      report.bump(existing ? 'updated' : 'created', 'quality_events');
      count += 1;
      total += 1;
    }
    perSheet[table.sheet] = count;
    if (count !== def.expected)
      report.warn(`${table.sheet}: ${count} NC (esperado ${def.expected}).`);
  }

  // Contador de folio por año (si se usó secuencia).
  for (const [year, seq] of Object.entries(seqByYear)) {
    await db.qualityEventFolioCounter.upsert({
      where: { organizationId_year: { organizationId: ORG_ID, year: Number(year) } },
      update: { lastSeq: seq },
      create: { organizationId: ORG_ID, year: Number(year), lastSeq: seq },
    });
  }

  if (total !== EXPECTED.eventos)
    report.warn(`Eventos NC totales: ${total} (esperado ${EXPECTED.eventos}).`);

  return { events: total, perSheet };
}
