/**
 * Hallazgos de auditoría (TASK-010). Folio `HAL-AAAA-####`. Conversión/enlace a
 * CAPA (sourceType `audit_nc`) y a tareas globales (TASK-009) sin duplicar sus
 * workflows. Scoping por organización + RLS.
 */
import { Prisma } from '@prisma/client';
import { getPrisma, withOrgContext } from './db';
import { assertCapaCreator, createCapaWithTx } from './capa';
import { createTask } from './tasks';
import {
  FINDING_CLASSIFICATIONS,
  FINDING_SEVERITIES,
  FindingNotCapaEligibleError,
  assertFindingTransition,
  capaEligibility,
  type FindingClassification,
  type FindingStatus,
} from '@/features/audits/finding-state';

type Tx = Prisma.TransactionClient;

export class FindingNotFoundError extends Error {
  constructor() {
    super('Hallazgo no encontrado en esta organización.');
    this.name = 'FindingNotFoundError';
  }
}
export class FindingPermissionError extends Error {
  constructor(message = 'No tienes permiso para esta acción.') {
    super(message);
    this.name = 'FindingPermissionError';
  }
}
export class FindingValidationError extends Error {
  errors: string[];
  constructor(errors: string[]) {
    super('Datos de hallazgo inválidos.');
    this.name = 'FindingValidationError';
    this.errors = errors;
  }
}

const inSet = <T extends string>(set: readonly T[], v: unknown, fallback: T): T =>
  (set as readonly string[]).includes(v as string) ? (v as T) : fallback;
const isoDate = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
const parseDate = (v: string | null | undefined) => (v ? new Date(`${v}T00:00:00.000Z`) : null);

async function memberRole(organizationId: string, userId: string): Promise<string> {
  const m = await getPrisma().membership.findFirst({
    where: { organizationId, userId },
    select: { role: true },
  });
  if (!m) throw new FindingPermissionError('No perteneces a esta organización.');
  return m.role;
}
const isAdmin = (role: string) => role === 'owner' || role === 'admin';
const canCreate = (role: string) => isAdmin(role) || role === 'evaluator';

async function userNames(ids: (string | null)[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter((x): x is string => Boolean(x)))];
  if (unique.length === 0) return new Map();
  const users = await getPrisma().user.findMany({
    where: { id: { in: unique } },
    select: { id: true, displayName: true, email: true },
  });
  return new Map(users.map((u) => [u.id, u.displayName ?? u.email]));
}

async function loadScoped(organizationId: string, findingId: string) {
  const f = await getPrisma().auditFinding.findFirst({ where: { id: findingId, organizationId } });
  if (!f) throw new FindingNotFoundError();
  return f;
}

async function nextFolio(tx: Tx, organizationId: string, year: number): Promise<string> {
  const rows = await tx.$queryRaw<{ last_seq: number }[]>`
    INSERT INTO audit_finding_folio_counters ("organization_id", "year", "last_seq")
    VALUES (${organizationId}::uuid, ${year}, 1)
    ON CONFLICT ("organization_id", "year")
    DO UPDATE SET "last_seq" = audit_finding_folio_counters."last_seq" + 1
    RETURNING "last_seq"`;
  const seq = rows[0]?.last_seq ?? 1;
  return `HAL-${year}-${String(seq).padStart(4, '0')}`;
}

export interface FindingInput {
  auditId: string;
  snapshotId?: string | null;
  siteId?: string | null;
  process?: string | null;
  title: string;
  description?: string | null;
  objectiveEvidence?: string | null;
  requirementBreached?: string | null;
  classification?: string;
  severity?: string;
  responsibleUserId?: string | null;
  committedDate?: string | null;
  immediateCorrection?: string | null;
}

export async function createFinding(
  organizationId: string,
  actorId: string,
  input: FindingInput,
): Promise<string> {
  const role = await memberRole(organizationId, actorId);
  if (!canCreate(role)) throw new FindingPermissionError('No tienes permiso para crear hallazgos.');
  if (!input.title?.trim()) throw new FindingValidationError(['El título es obligatorio.']);
  const audit = await getPrisma().audit.findFirst({
    where: { id: input.auditId, organizationId },
    select: { id: true, siteId: true },
  });
  if (!audit) throw new FindingValidationError(['La auditoría no pertenece a la organización.']);
  // Integridad del requisito (AUDIT-006 §6): si el hallazgo se asocia a un
  // requisito (snapshot), ese snapshot DEBE pertenecer a ESTA auditoría y a esta
  // organización. Esto bloquea hallazgos contra requisitos ajenos a la auditoría
  // (cruce entre auditorías) y contra snapshots de otra organización (cruce de
  // inquilino, aunque RLS ya restrinja por organización).
  if (input.snapshotId) {
    const snapshot = await getPrisma().auditRequirementSnapshot.findFirst({
      where: { id: input.snapshotId, auditId: input.auditId, organizationId },
      select: { id: true },
    });
    if (!snapshot)
      throw new FindingValidationError(['El requisito indicado no pertenece a esta auditoría.']);
  }
  const year = new Date().getUTCFullYear();
  return withOrgContext(organizationId, async (tx) => {
    const folio = await nextFolio(tx, organizationId, year);
    const finding = await tx.auditFinding.create({
      data: {
        organizationId,
        folio,
        auditId: input.auditId,
        snapshotId: input.snapshotId || null,
        siteId: input.siteId ?? audit.siteId ?? null,
        process: input.process ?? null,
        title: input.title.trim(),
        description: input.description ?? null,
        objectiveEvidence: input.objectiveEvidence ?? null,
        requirementBreached: input.requirementBreached ?? null,
        classification: inSet(FINDING_CLASSIFICATIONS, input.classification, 'observation'),
        severity: inSet(FINDING_SEVERITIES, input.severity, 'medium'),
        responsibleUserId: input.responsibleUserId || null,
        committedDate: parseDate(input.committedDate),
        immediateCorrection: input.immediateCorrection ?? null,
        detectedAt: new Date(),
        status: 'open',
        createdBy: actorId,
      },
    });
    if (input.snapshotId) {
      await tx.auditFindingRelation.create({
        data: {
          organizationId,
          findingId: finding.id,
          relationType: 'requirement',
          targetId: input.snapshotId,
          createdBy: actorId,
        },
      });
    }
    return finding.id;
  });
}

export async function updateFinding(
  organizationId: string,
  actorId: string,
  findingId: string,
  input: Partial<FindingInput>,
): Promise<void> {
  const f = await loadScoped(organizationId, findingId);
  const role = await memberRole(organizationId, actorId);
  if (!isAdmin(role) && f.createdBy !== actorId && f.responsibleUserId !== actorId) {
    throw new FindingPermissionError('No puedes editar este hallazgo.');
  }
  if (f.status === 'closed')
    throw new FindingValidationError(['El hallazgo cerrado es de solo lectura.']);
  await withOrgContext(organizationId, async (tx) => {
    await tx.auditFinding.update({
      where: { id: findingId },
      data: {
        title: input.title?.trim() ?? f.title,
        description: input.description ?? f.description,
        objectiveEvidence: input.objectiveEvidence ?? f.objectiveEvidence,
        requirementBreached: input.requirementBreached ?? f.requirementBreached,
        classification: input.classification
          ? inSet(FINDING_CLASSIFICATIONS, input.classification, 'observation')
          : f.classification,
        severity: input.severity ? inSet(FINDING_SEVERITIES, input.severity, 'medium') : f.severity,
        responsibleUserId:
          input.responsibleUserId === undefined
            ? f.responsibleUserId
            : input.responsibleUserId || null,
        committedDate:
          input.committedDate === undefined ? f.committedDate : parseDate(input.committedDate),
        immediateCorrection: input.immediateCorrection ?? f.immediateCorrection,
      },
    });
  });
}

export async function transitionFinding(
  organizationId: string,
  actorId: string,
  findingId: string,
  to: FindingStatus,
): Promise<void> {
  const f = await loadScoped(organizationId, findingId);
  const role = await memberRole(organizationId, actorId);
  if (!isAdmin(role) && f.responsibleUserId !== actorId && f.createdBy !== actorId) {
    throw new FindingPermissionError('No puedes cambiar el estado de este hallazgo.');
  }
  assertFindingTransition(f.status as FindingStatus, to);
  await withOrgContext(organizationId, async (tx) => {
    await tx.auditFinding.update({
      where: { id: findingId },
      data: { status: to, closedAt: to === 'closed' ? new Date() : f.closedAt },
    });
  });
}

/** Crea una CAPA (origen auditoría) desde el hallazgo y las enlaza. */
/** Conversión perdida por concurrencia (se resuelve devolviendo la CAPA ganadora). */
export class FindingConversionConflictError extends Error {
  constructor() {
    super('La conversión a CAPA no pudo completarse por una operación concurrente.');
    this.name = 'FindingConversionConflictError';
  }
}

/**
 * Conversión de hallazgo a CAPA (AUDIT-006 §12/§12.1/§13/§28). Garantías:
 *  - IDEMPOTENTE: si el hallazgo ya tiene CAPA, devuelve esa misma (no crea otra).
 *  - POLÍTICA DE ELEGIBILIDAD: fortaleza/evidencia insuficiente no son
 *    convertibles (capaEligibility === 'not_applicable' → error de dominio).
 *  - ATÓMICA y SIN DUPLICADOS bajo concurrencia: la CAPA se crea DENTRO de la
 *    misma transacción que reclama el hallazgo (`updateMany ... WHERE capaId IS
 *    NULL`). El contador de folio (`INSERT ... ON CONFLICT DO UPDATE`) serializa
 *    las transacciones rivales; la que pierde la carrera reclama 0 filas y
 *    revierte, deshaciendo también la CAPA que había creado (nunca queda CAPA
 *    huérfana). Al reintentar se devuelve la CAPA ganadora.
 *  - BIDIRECCIONAL: AuditFinding.capaId ↔ Capa.findingId quedan consistentes
 *    (la CAPA se crea con `findingId`; el hallazgo se actualiza con `capaId`).
 */
export async function convertFindingToCapa(
  organizationId: string,
  actorId: string,
  findingId: string,
  input: { severity?: string } = {},
): Promise<string> {
  const f = await loadScoped(organizationId, findingId);
  // Idempotencia: si el hallazgo ya tiene una CAPA vinculada, devolverla.
  if (f.capaId) return f.capaId;
  // Elegibilidad (§12.1): no se crea CAPA para fortalezas ni evidencia insuficiente.
  if (capaEligibility(f.classification as FindingClassification) === 'not_applicable')
    throw new FindingNotCapaEligibleError();
  // El rol se valida ANTES de abrir la transacción (createCapaWithTx no lo hace).
  await assertCapaCreator(organizationId, actorId);

  const capaSeverity =
    input.severity && ['low', 'medium', 'high', 'critical'].includes(input.severity)
      ? input.severity
      : f.severity;
  // La CAPA exige descripción no vacía; si el hallazgo no la tiene, se compone
  // con la evidencia objetiva y, en último término, con el título del hallazgo.
  const description =
    [f.description, f.objectiveEvidence ? `Evidencia: ${f.objectiveEvidence}` : null]
      .filter(Boolean)
      .join('\n\n') || f.title;

  try {
    return await withOrgContext(organizationId, async (tx) => {
      // Relectura dentro de la transacción: respeta la idempotencia si otra
      // transacción ya confirmó la conversión antes de que ésta comenzara.
      const cur = await tx.auditFinding.findFirst({
        where: { id: findingId, organizationId },
        select: { id: true, status: true, capaId: true },
      });
      if (!cur) throw new FindingNotFoundError();
      if (cur.capaId) return cur.capaId;

      const capaId = await createCapaWithTx(tx, organizationId, actorId, {
        title: f.title,
        description,
        sourceType: 'audit_nc',
        siteId: f.siteId ?? undefined,
        severity: capaSeverity as never,
        // Relación bidireccional: la CAPA referencia su hallazgo de origen.
        findingId: f.id,
      });

      // Reclamo condicional: sólo prospera si el hallazgo sigue SIN CAPA. Si otra
      // transacción lo reclamó entretanto, `count === 0` y revertimos todo.
      const claimed = await tx.auditFinding.updateMany({
        where: { id: findingId, organizationId, capaId: null },
        data: { capaId, status: cur.status === 'open' ? 'capa_open' : cur.status },
      });
      if (claimed.count === 0) throw new FindingConversionConflictError();

      await tx.auditFindingRelation.create({
        data: {
          organizationId,
          findingId,
          relationType: 'capa',
          targetId: capaId,
          createdBy: actorId,
        },
      });
      await tx.auditFollowUp.create({
        data: { organizationId, findingId, capaId, status: 'capa_open', createdBy: actorId },
      });
      return capaId;
    });
  } catch (e) {
    // Carrera concurrente: la CAPA rival ya quedó vinculada; devolverla.
    if (e instanceof FindingConversionConflictError) {
      const again = await loadScoped(organizationId, findingId);
      if (again.capaId) return again.capaId;
    }
    throw e;
  }
}

/**
 * Detector de inconsistencias del enlace bidireccional hallazgo↔CAPA (AUDIT-006
 * §13). SOLO LECTURA: nunca repara en silencio ni crea duplicados; devuelve las
 * discrepancias para que un operador decida. Cubre:
 *  - `finding_without_capa`: el hallazgo apunta a una CAPA que no existe.
 *  - `capa_backlink_mismatch`: la CAPA del hallazgo referencia OTRO hallazgo.
 *  - `capa_without_finding_backlink`: la CAPA del hallazgo no referencia ninguno.
 *  - `orphan_capa_backlink`: una CAPA referencia un hallazgo que no la referencia.
 */
export interface FindingCapaIntegrityIssue {
  readonly findingId: string;
  readonly folio: string;
  readonly capaId: string | null;
  readonly issue:
    | 'finding_without_capa'
    | 'capa_backlink_mismatch'
    | 'capa_without_finding_backlink'
    | 'orphan_capa_backlink';
}

export async function checkFindingCapaIntegrity(
  organizationId: string,
  auditId?: string,
): Promise<FindingCapaIntegrityIssue[]> {
  const prisma = getPrisma();
  const findings = await prisma.auditFinding.findMany({
    where: { organizationId, ...(auditId ? { auditId } : {}) },
    select: { id: true, folio: true, capaId: true },
  });
  const issues: FindingCapaIntegrityIssue[] = [];

  // Dirección hallazgo → CAPA.
  const linkedCapaIds = findings.map((f) => f.capaId).filter((x): x is string => Boolean(x));
  const capasById = new Map(
    (linkedCapaIds.length
      ? await prisma.capa.findMany({
          where: { organizationId, id: { in: linkedCapaIds } },
          select: { id: true, findingId: true },
        })
      : []
    ).map((c) => [c.id, c]),
  );
  for (const f of findings) {
    if (!f.capaId) continue;
    const capa = capasById.get(f.capaId);
    if (!capa) {
      issues.push({
        findingId: f.id,
        folio: f.folio,
        capaId: f.capaId,
        issue: 'finding_without_capa',
      });
    } else if (capa.findingId && capa.findingId !== f.id) {
      issues.push({
        findingId: f.id,
        folio: f.folio,
        capaId: f.capaId,
        issue: 'capa_backlink_mismatch',
      });
    } else if (!capa.findingId) {
      issues.push({
        findingId: f.id,
        folio: f.folio,
        capaId: f.capaId,
        issue: 'capa_without_finding_backlink',
      });
    }
  }

  // Dirección CAPA → hallazgo: CAPA que referencia un hallazgo (de esta
  // auditoría, si se acotó) cuyo capaId NO apunta de vuelta.
  const findingById = new Map(findings.map((f) => [f.id, f]));
  const backRefs = findings.length
    ? await prisma.capa.findMany({
        where: { organizationId, findingId: { in: findings.map((f) => f.id) } },
        select: { id: true, findingId: true },
      })
    : [];
  for (const c of backRefs) {
    if (!c.findingId) continue;
    const f = findingById.get(c.findingId);
    if (f && f.capaId !== c.id) {
      issues.push({
        findingId: c.findingId,
        folio: f.folio,
        capaId: c.id,
        issue: 'orphan_capa_backlink',
      });
    }
  }
  return issues;
}

export async function linkFindingCapa(
  organizationId: string,
  actorId: string,
  findingId: string,
  capaId: string,
): Promise<void> {
  const f = await loadScoped(organizationId, findingId);
  await memberRole(organizationId, actorId);
  // Idempotencia + no sobrescritura (§13): si el hallazgo ya está vinculado a la
  // misma CAPA, no hay nada que hacer; si lo está a OTRA, es un error (no se
  // reemplaza en silencio).
  if (f.capaId === capaId) return;
  if (f.capaId) throw new FindingValidationError(['El hallazgo ya está vinculado a otra CAPA.']);
  const capa = await getPrisma().capa.findFirst({
    where: { id: capaId, organizationId },
    select: { id: true, findingId: true },
  });
  if (!capa) throw new FindingValidationError(['La CAPA no pertenece a la organización.']);
  // La CAPA no puede pertenecer ya a un hallazgo distinto (consistencia 1:1).
  if (capa.findingId && capa.findingId !== findingId)
    throw new FindingValidationError(['La CAPA ya está vinculada a otro hallazgo.']);
  await withOrgContext(organizationId, async (tx) => {
    await tx.auditFinding.update({ where: { id: findingId }, data: { capaId } });
    // Enlace bidireccional: establece Capa.findingId si aún no apunta de vuelta.
    if (!capa.findingId)
      await tx.capa.updateMany({
        where: { id: capaId, organizationId, findingId: null },
        data: { findingId },
      });
    await tx.auditFindingRelation.create({
      data: {
        organizationId,
        findingId,
        relationType: 'capa',
        targetId: capaId,
        createdBy: actorId,
      },
    });
  });
}

/** Crea una tarea global de seguimiento enlazada al hallazgo (TASK-009). */
export async function createFindingTask(
  organizationId: string,
  actorId: string,
  findingId: string,
  input: { title?: string; targetDate?: string | null } = {},
): Promise<string> {
  const f = await loadScoped(organizationId, findingId);
  const taskId = await createTask(organizationId, actorId, {
    title: input.title?.trim() || `Seguimiento hallazgo ${f.folio}: ${f.title}`,
    taskType: 'follow_up',
    origin: 'other',
    responsibleUserId: f.responsibleUserId ?? undefined,
    siteId: f.siteId ?? undefined,
    targetDate: input.targetDate ?? isoDate(f.committedDate),
    sourceType: 'audit_finding',
    sourceId: findingId,
  });
  await withOrgContext(organizationId, async (tx) => {
    await tx.auditFindingRelation.create({
      data: {
        organizationId,
        findingId,
        relationType: 'task',
        targetId: taskId,
        createdBy: actorId,
      },
    });
  });
  return taskId;
}

export async function addFollowUp(
  organizationId: string,
  actorId: string,
  findingId: string,
  input: {
    correction?: string | null;
    responsibleUserId?: string | null;
    targetDate?: string | null;
    evidence?: string | null;
    status?: string;
    result?: string | null;
    comment?: string | null;
  },
): Promise<void> {
  const f = await loadScoped(organizationId, findingId);
  const role = await memberRole(organizationId, actorId);
  if (!isAdmin(role) && f.responsibleUserId !== actorId && f.createdBy !== actorId) {
    throw new FindingPermissionError('No puedes registrar seguimiento de este hallazgo.');
  }
  const status = inSet(
    [
      'open',
      'correction_in_progress',
      'capa_open',
      'pending_verification',
      'effective',
      'not_effective',
      'closed',
    ] as const,
    input.status,
    'correction_in_progress',
  );
  await withOrgContext(organizationId, async (tx) => {
    await tx.auditFollowUp.create({
      data: {
        organizationId,
        findingId,
        correction: input.correction ?? null,
        responsibleUserId: input.responsibleUserId || f.responsibleUserId,
        targetDate: parseDate(input.targetDate),
        evidence: input.evidence ?? null,
        status,
        verifierUserId: status === 'effective' || status === 'not_effective' ? actorId : null,
        verifiedAt: status === 'effective' || status === 'not_effective' ? new Date() : null,
        result: input.result ?? null,
        comment: input.comment ?? null,
        createdBy: actorId,
      },
    });
  });
}

export async function getFindingDetail(organizationId: string, findingId: string) {
  const prisma = getPrisma();
  const f = await loadScoped(organizationId, findingId);
  const [relations, followUps] = await Promise.all([
    prisma.auditFindingRelation.findMany({ where: { findingId, organizationId } }),
    prisma.auditFollowUp.findMany({
      where: { findingId, organizationId },
      orderBy: { createdAt: 'desc' },
    }),
  ]);
  const names = await userNames([
    f.responsibleUserId,
    f.createdBy,
    ...followUps.map((x) => x.responsibleUserId),
    ...followUps.map((x) => x.verifierUserId),
  ]);
  const audit = await prisma.audit.findFirst({
    where: { id: f.auditId, organizationId },
    select: { id: true, folio: true, title: true },
  });
  return {
    finding: {
      id: f.id,
      folio: f.folio,
      auditId: f.auditId,
      title: f.title,
      description: f.description,
      objectiveEvidence: f.objectiveEvidence,
      requirementBreached: f.requirementBreached,
      classification: f.classification,
      severity: f.severity,
      status: f.status,
      process: f.process,
      responsibleName: f.responsibleUserId ? (names.get(f.responsibleUserId) ?? null) : null,
      committedDate: isoDate(f.committedDate),
      immediateCorrection: f.immediateCorrection,
      capaId: f.capaId,
      readOnly: f.status === 'closed',
    },
    audit,
    relations: relations.map((r) => ({
      id: r.id,
      relationType: r.relationType,
      targetId: r.targetId,
      href: relationHref(r.relationType, r.targetId),
    })),
    followUps: followUps.map((x) => ({
      id: x.id,
      correction: x.correction,
      status: x.status,
      responsibleName: x.responsibleUserId ? (names.get(x.responsibleUserId) ?? null) : null,
      targetDate: isoDate(x.targetDate),
      result: x.result,
      verifierName: x.verifierUserId ? (names.get(x.verifierUserId) ?? null) : null,
      createdAt: x.createdAt,
    })),
  };
}

export function relationHref(relationType: string, targetId: string | null): string | null {
  if (!targetId) return null;
  switch (relationType) {
    case 'capa':
      return `/dashboard/capa/${targetId}`;
    case 'task':
      return `/dashboard/tasks/${targetId}`;
    case 'document':
    case 'document_version':
      return `/dashboard/documents/${targetId}`;
    default:
      return null;
  }
}

/** Hallazgos de la organización (para la vista global y dashboard). */
export async function listFindings(
  organizationId: string,
  filters: { status?: string; classification?: string; auditId?: string } = {},
) {
  const prisma = getPrisma();
  const t = new Date().toISOString().slice(0, 10);
  const where: Prisma.AuditFindingWhereInput = { organizationId };
  if (filters.status) where.status = filters.status;
  if (filters.classification) where.classification = filters.classification;
  if (filters.auditId) where.auditId = filters.auditId;
  const findings = await prisma.auditFinding.findMany({ where, orderBy: { createdAt: 'desc' } });
  const audits = await prisma.audit.findMany({
    where: { id: { in: [...new Set(findings.map((f) => f.auditId))] }, organizationId },
    select: { id: true, folio: true },
  });
  const auditFolio = new Map(audits.map((a) => [a.id, a.folio]));
  const names = await userNames(findings.map((f) => f.responsibleUserId));
  return findings.map((f) => ({
    id: f.id,
    folio: f.folio,
    auditId: f.auditId,
    auditFolio: auditFolio.get(f.auditId) ?? null,
    title: f.title,
    classification: f.classification,
    severity: f.severity,
    status: f.status,
    responsibleName: f.responsibleUserId ? (names.get(f.responsibleUserId) ?? null) : null,
    committedDate: isoDate(f.committedDate),
    capaId: f.capaId,
    overdue:
      f.status !== 'closed' &&
      f.status !== 'effective' &&
      !!isoDate(f.committedDate) &&
      isoDate(f.committedDate)! < t,
  }));
}
