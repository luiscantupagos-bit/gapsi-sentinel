/**
 * Agregado de LECTURA para la landing «resumen primero» de HACCP (PLATFORM-UX-REDESIGN fase 3).
 *
 * UX-ONLY: NO reimplementa ni altera la metodología HACCP. Reutiliza VERBATIM las funciones de
 * lectura existentes y el cálculo canónico de preparación (`computeHaccpReadiness`):
 *  - `listHaccpPlans` / `defaultHaccpReportVersionId` (identidad de plan + versión vigente),
 *  - `buildHaccpFormalPlan` → `totals` (peligros, PCC/PPRO/PPR, validaciones) + readiness real,
 *  - `getVerifications` → ocurrencias programadas (vencidas / próximas).
 *
 * No inventa datos: los planes sin versión muestran estado «sin versión» y el resto de métricas se
 * derivan de los conteos reales. HACCP↔CAPA no tiene relación de respaldo (DATA-GAP HACCP-CAPA-LINK);
 * no se fabrica ningún vínculo aquí.
 *
 * NOTA de desempeño (follow-up HACCP-LANDING-AGGREGATE-PERF): arma el plan formal por cada plan para
 * obtener readiness/totales canónicos. Aceptable para el volumen real de planes HACCP por tenant
 * (pocos); si creciera, conviene materializar un resumen por versión en vez de recomputar.
 */
import { getPrisma } from './db';
import { listHaccpPlans } from './haccp';
import { buildHaccpFormalPlan, defaultHaccpReportVersionId } from './haccp-report';
import { getVerifications } from './haccp-verification';
import { computeHaccpReadiness } from '@/features/haccp/haccp-report';

const HACCP_RECORD_SOURCES = ['haccp_control_plan', 'haccp_verification'];

export interface HaccpLandingPlanCard {
  id: string;
  code: string;
  title: string;
  siteName: string | null;
  status: string;
  versionLabel: string | null;
  responsibleName: string | null;
  nextReviewAt: string | null;
  hasVersion: boolean;
  /** Preparación metodológica real (12 pasos); readinessComplete = pasos en estado «Completo». */
  readinessComplete: number;
  readinessTotal: number;
  readinessReview: number;
  /** Peligros significativos (base de medidas de control); el totals formal no expone el bruto. */
  significant: number;
  pcc: number;
  ppro: number;
  ppr: number;
  validationsPending: number;
  verificationsOverdue: number;
  verificationsUpcoming: number;
}

export interface HaccpLandingVerificationRow {
  id: string;
  planId: string;
  planCode: string;
  title: string;
  dueAt: string | null;
  responsibleName: string | null;
  overdue: boolean;
  taskId: string | null;
  recordId: string | null;
}

export interface HaccpLandingRecord {
  id: string;
  recordNumber: string;
  formTitle: string;
  sourceType: string | null;
  at: string;
}

export interface HaccpLanding {
  summary: {
    plans: number;
    published: number;
    draft: number;
    totalPcc: number;
    validationsPending: number;
    verificationsOverdue: number;
    verificationsUpcoming: number;
  };
  plans: HaccpLandingPlanCard[];
  verifications: HaccpLandingVerificationRow[];
  recentRecords: HaccpLandingRecord[];
}

export async function getHaccpLanding(organizationId: string): Promise<HaccpLanding> {
  const plans = await listHaccpPlans(organizationId);

  const cards: HaccpLandingPlanCard[] = [];
  const verifications: HaccpLandingVerificationRow[] = [];

  await Promise.all(
    plans.map(async (p) => {
      const versionId = await defaultHaccpReportVersionId(organizationId, p.id);
      const base: HaccpLandingPlanCard = {
        id: p.id,
        code: p.code,
        title: p.title,
        siteName: p.siteName,
        status: p.status,
        versionLabel: p.currentVersionLabel,
        responsibleName: p.responsibleName,
        nextReviewAt: p.nextReviewAt,
        hasVersion: Boolean(versionId),
        readinessComplete: 0,
        readinessTotal: 12,
        readinessReview: 0,
        significant: 0,
        pcc: 0,
        ppro: 0,
        ppr: 0,
        validationsPending: 0,
        verificationsOverdue: 0,
        verificationsUpcoming: 0,
      };
      if (!versionId) {
        cards.push(base);
        return;
      }

      const [formal, verif] = await Promise.all([
        buildHaccpFormalPlan(organizationId, p.id, versionId),
        getVerifications(organizationId, p.id),
      ]);

      const readiness = computeHaccpReadiness(formal);
      base.readinessComplete = readiness.filter((r) => r.status === 'complete').length;
      base.readinessTotal = readiness.length;
      base.readinessReview = readiness.filter((r) => r.status === 'review_required').length;

      const t = formal.totals;
      base.significant = t.significant;
      base.pcc = t.pcc;
      base.ppro = t.ppro;
      base.ppr = t.ppr;
      base.validationsPending = t.validationsPending;

      const occ = verif?.occurrences ?? [];
      base.verificationsOverdue = occ.filter((o) => o.overdue).length;
      base.verificationsUpcoming = occ.filter((o) => !o.overdue && !o.completed).length;

      for (const o of occ) {
        verifications.push({
          id: o.id,
          planId: p.id,
          planCode: p.code,
          title: o.title,
          dueAt: o.dueAtLabel,
          responsibleName: o.responsibleName,
          overdue: o.overdue,
          taskId: o.taskId,
          recordId: o.recordId,
        });
      }

      cards.push(base);
    }),
  );

  // Orden estable: primero los que requieren atención (revisión/vencidos), luego por código.
  cards.sort((a, b) => {
    const aw = a.readinessReview + a.verificationsOverdue + a.validationsPending;
    const bw = b.readinessReview + b.verificationsOverdue + b.validationsPending;
    if (aw !== bw) return bw - aw;
    return a.code.localeCompare(b.code);
  });

  // Verificaciones: vencidas primero, luego por fecha ascendente; recorte a las más relevantes.
  verifications.sort((a, b) => {
    if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
    return (a.dueAt ?? '9999').localeCompare(b.dueAt ?? '9999');
  });

  const recentRows = await getPrisma().recordInstance.findMany({
    where: { organizationId, sourceType: { in: HACCP_RECORD_SOURCES } },
    orderBy: { createdAt: 'desc' },
    take: 6,
    select: {
      id: true,
      recordNumber: true,
      formTitle: true,
      sourceType: true,
      createdAt: true,
    },
  });
  const recentRecords: HaccpLandingRecord[] = recentRows.map((r) => ({
    id: r.id,
    recordNumber: r.recordNumber,
    formTitle: r.formTitle,
    sourceType: r.sourceType,
    at: r.createdAt.toISOString().slice(0, 10),
  }));

  const summary = {
    plans: cards.length,
    published: cards.filter((c) => c.status === 'published').length,
    draft: cards.filter((c) => c.status === 'draft' || c.status === 'in_review').length,
    totalPcc: cards.reduce((s, c) => s + c.pcc, 0),
    validationsPending: cards.reduce((s, c) => s + c.validationsPending, 0),
    verificationsOverdue: cards.reduce((s, c) => s + c.verificationsOverdue, 0),
    verificationsUpcoming: cards.reduce((s, c) => s + c.verificationsUpcoming, 0),
  };

  return { summary, plans: cards, verifications: verifications.slice(0, 8), recentRecords };
}
