import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { listProjects, listOrgMembers } from '@/server/projects';
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABEL,
  PROJECT_TYPES,
  PROJECT_TYPE_LABEL,
} from '@/features/projects/project-state';
import { PageHeader } from '../../_components/ui';
import { ProjectTable } from '../_components/ProjectBits';

/**
 * SEGUNDA CAPA de Proyectos (PLATFORM-UX-REDESIGN Fase 4): tabla completa con filtros.
 * La primera capa (resumen/alertas/avance) vive en /dashboard/projects.
 */
export default async function ProjectsListPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    type?: string;
    responsible?: string;
    risk?: string;
  }>;
}) {
  const session = await requireServerSession();
  const sp = await searchParams;
  const riskOnly = sp.risk === '1';

  const [rows, members] = await Promise.all([
    listProjects(session.organizationId, {
      search: sp.q?.trim() || undefined,
      status: sp.status || undefined,
      type: sp.type || undefined,
      responsibleUserId: sp.responsible || undefined,
    }),
    listOrgMembers(session.organizationId),
  ]);

  const filtered = riskOnly ? rows.filter((r) => r.overdue) : rows;

  return (
    <main className="container">
      <p>
        <Link href="/dashboard/projects">← Volver al resumen de proyectos</Link>
      </p>
      <PageHeader
        title="Listado de proyectos"
        subtitle="Todos los proyectos con filtros por estado, tipo, responsable y riesgo."
        actions={
          <Link className="button button--primary" href="/dashboard/projects/new">
            Nuevo proyecto
          </Link>
        }
      />

      <form method="get" className="filters">
        <input
          type="search"
          name="q"
          defaultValue={sp.q ?? ''}
          placeholder="Código o nombre"
          aria-label="Buscar proyectos"
        />
        <select name="status" defaultValue={sp.status ?? ''} aria-label="Estado">
          <option value="">Todos los estados</option>
          {PROJECT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {PROJECT_STATUS_LABEL[st]}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={sp.type ?? ''} aria-label="Tipo de proyecto">
          <option value="">Todos los tipos</option>
          {PROJECT_TYPES.map((ty) => (
            <option key={ty} value={ty}>
              {PROJECT_TYPE_LABEL[ty]}
            </option>
          ))}
        </select>
        <select name="responsible" defaultValue={sp.responsible ?? ''} aria-label="Responsable">
          <option value="">Todos los responsables</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        {riskOnly ? <input type="hidden" name="risk" value="1" /> : null}
        <button type="submit" className="button button--ghost">
          Filtrar
        </button>
      </form>

      {riskOnly ? (
        <p className="landing-panel__hint">
          Mostrando solo proyectos <strong>en riesgo</strong> (activos con fecha objetivo vencida).{' '}
          <Link href="/dashboard/projects/list">Quitar filtro</Link>
        </p>
      ) : null}

      <ProjectTable rows={filtered} />
    </main>
  );
}
