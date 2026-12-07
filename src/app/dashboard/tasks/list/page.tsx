import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { listGlobalTasks, type TaskFilters } from '@/server/tasks';
import { PageHeader } from '../../_components/ui';
import { GlobalTaskTable } from '../_components/TaskBits';

const TABS: { key: string; label: string; filters: TaskFilters }[] = [
  { key: 'mine', label: 'Mis tareas', filters: { scope: 'mine' } },
  { key: 'all', label: 'Todas', filters: {} },
  { key: 'pending', label: 'Pendientes', filters: { quick: 'pending' } },
  { key: 'in_progress', label: 'En progreso', filters: { quick: 'in_progress' } },
  { key: 'due_today', label: 'Hoy', filters: { quick: 'due_today' } },
  { key: 'due_soon', label: 'Próximas a vencer', filters: { quick: 'due_soon' } },
  { key: 'overdue', label: 'Vencidas', filters: { quick: 'overdue' } },
  { key: 'high_priority', label: 'Alta prioridad', filters: { quick: 'high_priority' } },
  { key: 'blocked', label: 'Bloqueadas', filters: { quick: 'blocked' } },
  { key: 'completed', label: 'Completadas', filters: { quick: 'completed' } },
];

/**
 * PLATFORM-UX-REDESIGN fase 3 — SEGUNDA CAPA de Tareas: el listado tabular con filtros rápidos. La
 * landing (/dashboard/tasks) enlaza aquí con ?tab= (vencidas, hoy, alta prioridad…) y ?responsible=
 * para abrir vistas filtradas. Reubicado desde la landing; sin cambios de lógica.
 */
export default async function TasksListPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; responsible?: string }>;
}) {
  const session = await requireServerSession();
  const sp = await searchParams;
  const tabKey = TABS.some((t) => t.key === sp.tab) ? sp.tab! : 'all';
  const tab = TABS.find((t) => t.key === tabKey)!;
  const search = sp.q?.trim() || undefined;
  const responsible = sp.responsible?.trim() || undefined;

  const items = await listGlobalTasks(session.organizationId, session.userId, {
    ...tab.filters,
    responsibleUserId: responsible,
    search,
  });

  const qs = (key: string) =>
    `?tab=${key}${search ? `&q=${encodeURIComponent(search)}` : ''}${
      responsible ? `&responsible=${encodeURIComponent(responsible)}` : ''
    }`;

  return (
    <main className="container">
      <p>
        <Link href="/dashboard/tasks">← Volver al resumen de tareas</Link>
      </p>
      <PageHeader
        title="Listado de tareas"
        subtitle="Todas las tareas con filtros rápidos por estado, fecha, prioridad y responsable."
        actions={
          <Link className="button button--primary" href="/dashboard/tasks/new">
            Nueva tarea
          </Link>
        }
      />

      <nav className="tabs" aria-label="Filtros rápidos de tareas">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/dashboard/tasks/list${qs(t.key)}`}
            className={`tab${t.key === tabKey ? ' is-active' : ''}`}
            aria-current={t.key === tabKey ? 'page' : undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="list-toolbar">
        <form method="get" className="searchbar">
          <input type="hidden" name="tab" value={tabKey} />
          {responsible ? <input type="hidden" name="responsible" value={responsible} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={search ?? ''}
            placeholder="Buscar por código o título…"
            aria-label="Buscar tareas"
          />
          <button type="submit" className="button button--ghost">
            Buscar
          </button>
        </form>
        <div className="list-toolbar__links">
          <Link className="button button--ghost" href="/dashboard/tasks/board">
            Tablero
          </Link>
          <Link className="button button--ghost" href="/dashboard/tasks/calendar">
            Calendario
          </Link>
          <Link className="button button--ghost" href="/dashboard/tasks/workload">
            Carga de trabajo
          </Link>
        </div>
      </div>

      <GlobalTaskTable items={items} />
    </main>
  );
}
