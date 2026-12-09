/**
 * DATA-001 · Verificación de la carga local.
 *
 * - Conteos por tabla (scoped a ELIZAGRO) vs. referencia.
 * - El barrido de nombres se omite: por decisión del usuario se CONSERVAN los
 *   nombres tal cual en el contenido (fidelidad al original).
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

  // Nombres: se conservan por decisión del usuario; no se barre la BD.
  void discarded;
  void NAME_SCAN;
  const nameHits: VerifyResult['nameHits'] = [];

  return { counts, nameHits, namesScanned: 0 };
}
