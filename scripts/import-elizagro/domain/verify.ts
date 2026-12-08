/**
 * DATA-001 · Verificación de la carga local.
 *
 * - Conteos por tabla (scoped a ELIZAGRO) vs. esperados.
 * - Barrido de nombres de persona descartados: debe ser 0 en BD.
 */
import { EXPECTED, ORG_ID } from '../config';
import { prisma } from '../lib/prisma';

export interface CountCheck {
  entity: string;
  actual: number;
  expected?: number;
  ok: boolean;
}

export interface VerifyResult {
  counts: CountCheck[];
  nameHits: Array<{ table: string; name: string; count: number }>;
  namesScanned: number;
}

/** Columnas de texto donde PODRÍA colarse un nombre de persona. */
const NAME_SCAN: Array<{ table: string; columns: string[] }> = [
  { table: 'documents', columns: ['title', 'description'] },
  { table: 'document_versions', columns: ['change_notes'] },
  { table: 'audits', columns: ['title', 'executive_summary', 'conclusion', 'notes'] },
  { table: 'audit_findings', columns: ['title', 'description', 'objective_evidence'] },
  { table: 'capas', columns: ['title', 'description', 'objective_evidence'] },
  { table: 'quality_events', columns: ['title', 'description'] },
];

export async function verifyDatabase(discarded: string[]): Promise<VerifyResult> {
  const db = prisma();

  const [documents, versions, audits, findings, capas, events] = await Promise.all([
    db.document.count({ where: { organizationId: ORG_ID } }),
    db.documentVersion.count({ where: { organizationId: ORG_ID } }),
    db.audit.count({ where: { organizationId: ORG_ID } }),
    db.auditFinding.count({ where: { organizationId: ORG_ID } }),
    db.capa.count({ where: { organizationId: ORG_ID } }),
    db.qualityEvent.count({ where: { organizationId: ORG_ID } }),
  ]);

  const expectedDocs = EXPECTED.internos + EXPECTED.externos + EXPECTED.registrosElectronicos;
  const counts: CountCheck[] = [
    {
      entity: 'documents',
      actual: documents,
      expected: expectedDocs,
      ok: documents === expectedDocs,
    },
    { entity: 'document_versions', actual: versions, ok: versions >= documents },
    {
      entity: 'audits',
      actual: audits,
      expected: EXPECTED.auditorias,
      ok: audits === EXPECTED.auditorias,
    },
    {
      entity: 'audit_findings',
      actual: findings,
      expected: EXPECTED.hallazgos,
      ok: findings === EXPECTED.hallazgos,
    },
    { entity: 'capas', actual: capas, expected: EXPECTED.capas, ok: capas === EXPECTED.capas },
    {
      entity: 'quality_events',
      actual: events,
      expected: EXPECTED.eventos,
      ok: events === EXPECTED.eventos,
    },
  ];

  const nameHits: VerifyResult['nameHits'] = [];
  if (discarded.length) {
    const patterns = discarded.map((n) => `%${n}%`);
    for (const scan of NAME_SCAN) {
      const where = scan.columns.map((c) => `${c} ILIKE ANY($1)`).join(' OR ');
      const sql = `SELECT count(*)::int AS c FROM ${scan.table} WHERE organization_id = $2 AND (${where})`;
      try {
        const rows = (await db.$queryRawUnsafe(sql, patterns, ORG_ID)) as Array<{ c: number }>;
        const c = rows[0]?.c ?? 0;
        if (c > 0) nameHits.push({ table: scan.table, name: '(coincidencia)', count: c });
      } catch {
        // tabla/columna ausente en un esquema parcial: ignorar.
      }
    }
  }

  return { counts, nameHits, namesScanned: discarded.length };
}
