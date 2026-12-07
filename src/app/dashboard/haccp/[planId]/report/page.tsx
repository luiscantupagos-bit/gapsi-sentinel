import { notFound } from 'next/navigation';
import { requireServerSession } from '@/server/session';
import { HaccpNotFoundError } from '@/server/haccp';
import { buildHaccpFormalPlan, defaultHaccpReportVersionId } from '@/server/haccp-report';
import { renderHaccpPlanReportHtml } from '@/features/haccp/haccp-report';
import { PaginatedDocument } from '../../../documents/[documentId]/_components/PaginatedDocument';
import { PrintControls } from '../../../documents/[documentId]/copy/_components/PrintControls';

/**
 * HACCP-007 — Plan HACCP FORMAL (12 pasos) en hojas físicas, mismo motor de páginas que la salida
 * documental. Renderiza una VERSIÓN EXACTA: `?version=<planVersionId>`; sin parámetro usa la
 * vigente (no asume «current» a ciegas). Versión ajena / otra organización → 404.
 */
export default async function HaccpReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ planId: string }>;
  searchParams: Promise<{ version?: string; print?: string }>;
}) {
  const session = await requireServerSession();
  const { planId } = await params;
  const { version, print } = await searchParams;

  const versionId = version ?? (await defaultHaccpReportVersionId(session.organizationId, planId));
  if (!versionId) notFound();

  let data;
  try {
    data = await buildHaccpFormalPlan(session.organizationId, planId, versionId);
  } catch (error) {
    if (error instanceof HaccpNotFoundError) notFound();
    throw error;
  }

  const html = renderHaccpPlanReportHtml(data);
  const backHref = `/dashboard/haccp/${planId}`;
  // `?print=0` = sólo vista previa (no abre el diálogo de impresión automáticamente).
  return (
    <main className="copy-page">
      <PrintControls
        backHref={backHref}
        note="Plan HACCP formal (vista previa e impresión / PDF)."
        autoPrint={print !== '0'}
      />
      <PaginatedDocument html={html} pageSize="letter" />
    </main>
  );
}
