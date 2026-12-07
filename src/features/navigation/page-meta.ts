/**
 * PLATFORM-UX-REDESIGN fase 1 — título y contexto de página derivados de la RUTA (sin hardcodes
 * dispersos por pantalla). Reutiliza el catálogo de navegación (fuente única de etiquetas) y
 * `activeNavHref` para resolver el módulo activo por prefijo más específico; así un detalle
 * (p. ej. `/dashboard/kpis/abc`) conserva el título del módulo («Indicadores»).
 *
 * Los subtítulos son descripciones reales y breves del propósito del módulo (contexto), nunca datos
 * inventados. Solo se definen donde aportan; el resto de módulos muestran solo el título.
 */
import { NAV_ITEMS, activeNavHref } from '@/app/dashboard/_components/nav-config';

export interface PageMeta {
  title: string;
  subtitle?: string;
}

/** Títulos que difieren de la etiqueta del menú (p. ej. «Panel» → «Dashboard»). */
const TITLE_OVERRIDES: Record<string, string> = {
  '/dashboard': 'Dashboard',
};

/** Contexto/subtítulo por módulo (descripciones reales del propósito). */
const SUBTITLES: Record<string, string> = {
  '/dashboard': 'Resumen general del Sistema de Gestión',
  '/dashboard/kpis': 'Seguimiento del desempeño de los sistemas de gestión',
  '/dashboard/documents': 'Control documental del Sistema de Gestión',
  '/dashboard/records': 'Registros digitales y evidencia operativa',
  '/dashboard/haccp': 'Planes HACCP y análisis de peligros',
  '/dashboard/audits/programs': 'Programas y recurrencia de auditorías',
  '/dashboard/diagnostics': 'Evaluaciones de cumplimiento por esquema',
  '/dashboard/audits': 'Programa, ejecución y hallazgos de auditoría',
  '/dashboard/capa': 'Acciones correctivas y preventivas',
  '/dashboard/capa/analysis': 'Herramientas de análisis de causa raíz',
  '/dashboard/analytics': 'Analítica y estudios del sistema',
  '/dashboard/tasks': 'Tareas y asignaciones del sistema',
  '/dashboard/projects': 'Proyectos e hitos',
  '/dashboard/settings': 'Configuración general del negocio',
};

/** Deriva título y contexto de la ruta actual. */
export function pageMeta(pathname: string): PageMeta {
  const href = activeNavHref(pathname);
  const item = NAV_ITEMS.find((i) => i.href === href);
  const title = TITLE_OVERRIDES[href] ?? item?.label ?? 'C3 Sentinel';
  const subtitle = SUBTITLES[href];
  return subtitle ? { title, subtitle } : { title };
}
