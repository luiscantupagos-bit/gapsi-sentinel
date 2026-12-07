// Configuración de navegación del área privada (CORE-ALIGN-001).
// Datos puros (sin estado de cliente) para poder reutilizarse y probarse.
import {
  IconAnalysis,
  IconAudit,
  IconCalendar,
  IconCapa,
  IconChart,
  IconDiagnostic,
  IconDoc,
  IconGauge,
  IconInbox,
  IconPanel,
  IconProjects,
  IconReport,
  IconSettings,
  IconTasks,
} from './icons';

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};
export type NavGroup = { title: string | null; items: NavItem[] };

// PLATFORM-UX-REDESIGN fase 1 — agrupación por dominio operativo (Gestión / Cumplimiento /
// Análisis / Operación / Sistema). Solo rutas REALES existentes (sin «Juntas», que aún no existe,
// ni módulos inventados). «Programas» apunta a los programas de auditoría (recurrencia), la única
// ruta de programas que existe hoy.
export const NAV_GROUPS: NavGroup[] = [
  { title: null, items: [{ href: '/dashboard', label: 'Panel', icon: IconPanel }] },
  {
    title: 'Gestión',
    items: [
      { href: '/dashboard/documents', label: 'Documentos', icon: IconDoc },
      { href: '/dashboard/records', label: 'Registros', icon: IconTasks },
      { href: '/dashboard/haccp', label: 'HACCP', icon: IconReport },
      { href: '/dashboard/audits/programs', label: 'Programas', icon: IconCalendar },
    ],
  },
  {
    title: 'Cumplimiento',
    items: [
      { href: '/dashboard/diagnostics', label: 'Diagnósticos', icon: IconDiagnostic },
      { href: '/dashboard/audits', label: 'Auditorías', icon: IconAudit },
      { href: '/dashboard/capa', label: 'Acciones correctivas', icon: IconCapa },
      { href: '/dashboard/kpis', label: 'Indicadores', icon: IconGauge },
    ],
  },
  {
    title: 'Análisis',
    items: [
      { href: '/dashboard/capa/analysis', label: 'Análisis de causa', icon: IconAnalysis },
      { href: '/dashboard/analytics', label: 'Analítica', icon: IconChart },
    ],
  },
  {
    title: 'Operación',
    items: [
      { href: '/dashboard/my-work', label: 'Mi trabajo', icon: IconInbox },
      { href: '/dashboard/tasks', label: 'Tareas', icon: IconTasks },
      { href: '/dashboard/projects', label: 'Proyectos', icon: IconProjects },
    ],
  },
  {
    title: 'Sistema',
    items: [{ href: '/dashboard/settings', label: 'Configuración', icon: IconSettings }],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function activeNavHref(pathname: string): string {
  const matches = NAV_ITEMS.filter(
    (i) => pathname === i.href || pathname.startsWith(`${i.href}/`),
  ).sort((a, b) => b.href.length - a.href.length);
  return matches[0]?.href ?? '';
}
