import { notFound } from 'next/navigation';
import { requireServerSession } from '@/server/session';
import { AuditWorkspaceNotFoundError, getAuditWorkspace } from '@/server/audit-workspace';
import { AuditWorkspace } from './_components/AuditWorkspace';

/**
 * AUDIT-005 — Ruta de ejecución de auditoría (workspace universal). Carga todo el
 * estado compuesto en servidor (sin N+1) y lo entrega al workspace cliente. ISO
 * 9001 es sólo el contenido: esta ruta sirve para cualquier marco.
 */
export default async function ExecutePage({ params }: { params: Promise<{ auditId: string }> }) {
  const session = await requireServerSession();
  const { auditId } = await params;
  let data;
  try {
    data = await getAuditWorkspace(session.organizationId, session.userId, auditId);
  } catch (error) {
    if (error instanceof AuditWorkspaceNotFoundError) notFound();
    throw error;
  }
  return <AuditWorkspace data={data} />;
}
