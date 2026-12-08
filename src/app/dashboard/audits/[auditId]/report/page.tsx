import { notFound } from 'next/navigation';
import { requireServerSession } from '@/server/session';
import { AuditWorkspaceNotFoundError } from '@/server/audit-workspace';
import { buildAuditFormalReport } from '@/server/audit-report';
import { renderAuditReportHtml } from '@/features/audits/audit-report';
import { PaginatedDocument } from '../../../documents/[documentId]/_components/PaginatedDocument';
import { PrintControls } from '../../../documents/[documentId]/copy/_components/PrintControls';

/**
 * AUDIT-007 — INFORME FORMAL de auditoría en hojas físicas, mismo motor de páginas
 * (`PaginatedDocument`) que el Plan HACCP formal y el reporte CAPA 8D. La auditoría
 * ya está fijada a su versión exacta (snapshots inmutables), así que no hay
 * `?version=`: el informe se reconstruye siempre desde esos snapshots. `?print=0`
 * = sólo vista previa. Auditoría ajena / otra organización → 404.
 */
export default async function AuditReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ auditId: string }>;
  searchParams: Promise<{ print?: string }>;
}) {
  const session = await requireServerSession();
  const { auditId } = await params;
  const { print } = await searchParams;

  let data;
  try {
    data = await buildAuditFormalReport(session.organizationId, session.userId, auditId);
  } catch (error) {
    if (error instanceof AuditWorkspaceNotFoundError) notFound();
    throw error;
  }

  const html = renderAuditReportHtml(data);
  const backHref = `/dashboard/audits/${auditId}/execute`;
  return (
    <main className="copy-page">
      <PrintControls
        backHref={backHref}
        note="Informe formal de auditoría (vista previa e impresión / PDF)."
        autoPrint={print !== '0'}
      />
      <PaginatedDocument html={html} pageSize="letter" />
    </main>
  );
}
