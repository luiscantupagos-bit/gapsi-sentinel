/**
 * «Mi trabajo» (PLATFORM-UX-REDESIGN Fase 4) — vista transversal POR USUARIO.
 *
 * COMPOSICIÓN pura sobre servicios existentes (no un agregador nuevo ni un esquema nuevo):
 * - tareas propias: `listGlobalTasks(scope: 'mine')` (nativas + agregadas asignadas al usuario);
 * - proyectos propios: `listProjects({ responsibleUserId })`.
 *
 * Todo con scoping por organización (heredado de los servicios reutilizados) y datos REALES.
 */
import { listGlobalTasks } from './tasks';
import { listProjects } from './projects';

const TERMINAL_TASK_STATUSES = ['completed', 'cancelled'] as const;
const HIGH_PRIORITIES = ['high', 'urgent'] as const;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export interface MyWorkTask {
  id: string;
  code: string;
  title: string;
  status: string;
  statusLabel: string;
  priority: string | null;
  targetDate: string | null;
  overdue: boolean;
  href: string;
  projectName: string | null;
}
export interface MyWorkProject {
  id: string;
  folio: string;
  name: string;
  status: string;
  progress: number;
  targetDate: string | null;
  overdue: boolean;
  openTasks: number;
  totalTasks: number;
}
export interface MyWork {
  summary: {
    openTasks: number;
    overdueTasks: number;
    dueToday: number;
    dueSoon: number;
    highPriority: number;
    projects: number;
    activeProjects: number;
    projectsAtRisk: number;
  };
  tasks: MyWorkTask[];
  projects: MyWorkProject[];
}

export async function getMyWork(organizationId: string, userId: string): Promise<MyWork> {
  const t = today();
  const soon = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const [allMine, myProjects] = await Promise.all([
    listGlobalTasks(organizationId, userId, { scope: 'mine' }),
    listProjects(organizationId, { responsibleUserId: userId }),
  ]);

  const openMine = allMine.filter(
    (i) => !(TERMINAL_TASK_STATUSES as readonly string[]).includes(i.status),
  );

  const summary = {
    openTasks: openMine.length,
    overdueTasks: openMine.filter((i) => i.overdue).length,
    dueToday: openMine.filter((i) => i.targetDate === t).length,
    dueSoon: openMine.filter((i) => i.targetDate && i.targetDate > t && i.targetDate <= soon)
      .length,
    highPriority: openMine.filter(
      (i) => i.priority != null && (HIGH_PRIORITIES as readonly string[]).includes(i.priority),
    ).length,
    projects: myProjects.length,
    activeProjects: myProjects.filter((p) => p.status === 'active').length,
    projectsAtRisk: myProjects.filter((p) => p.overdue).length,
  };

  // Tareas propias abiertas: vencidas primero, luego por fecha objetivo ascendente (sin fecha al final).
  const rank = (i: (typeof openMine)[number]): number => {
    if (i.overdue) return 0;
    if (!i.targetDate) return 3;
    if (i.targetDate === t) return 1;
    return 2;
  };
  const tasks: MyWorkTask[] = [...openMine]
    .sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      const da = a.targetDate ?? '9999-12-31';
      const db = b.targetDate ?? '9999-12-31';
      return da.localeCompare(db);
    })
    .slice(0, 12)
    .map((i) => ({
      id: i.id,
      code: i.folio ?? i.sourceFolio ?? 'Tarea',
      title: i.title,
      status: i.status,
      statusLabel: i.statusLabel,
      priority: i.priority,
      targetDate: i.targetDate,
      overdue: i.overdue,
      href: i.detailHref ?? i.originHref,
      projectName: i.projectName,
    }));

  const projects: MyWorkProject[] = myProjects.map((p) => ({
    id: p.id,
    folio: p.folio,
    name: p.name,
    status: p.status,
    progress: p.progress,
    targetDate: p.targetDate,
    overdue: p.overdue,
    openTasks: p.openTasks,
    totalTasks: p.totalTasks,
  }));

  return { summary, tasks, projects };
}
