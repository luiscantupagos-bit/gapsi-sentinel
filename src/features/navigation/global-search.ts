/**
 * PLATFORM-UX-REDESIGN fase 1 — motor del buscador global (SHELL funcional).
 *
 * Datos puros y desacoplados de cualquier módulo: el componente de UI compone un arreglo de
 * `SearchSource` y las ejecuta. Hoy existe UNA sola fuente real (navegación a módulos: rutas
 * existentes), pero la forma `SearchSource` permite enchufar en el futuro documentos, registros,
 * CAPA, auditorías, HACCP, tareas, programas y proyectos sin acoplar el componente a un módulo.
 *
 * Regla honesta: NO se inventan resultados. Si una consulta no coincide con ninguna fuente real,
 * el componente muestra un estado vacío explícito (no filas falsas).
 */

export interface SearchResult {
  /** Identidad estable del resultado (para keys y navegación con teclado). */
  id: string;
  /** Texto visible. */
  label: string;
  /** Ruta real a navegar. */
  href: string;
  /** Agrupación visible (p. ej. «Módulos»). */
  group: string;
}

/** Entrada mínima de un módulo navegable (href + etiqueta); desacoplada de iconos/React. */
export interface SearchModule {
  href: string;
  label: string;
}

/** Una fuente de búsqueda: recibe la consulta cruda y devuelve resultados REALES (puede ir vacía). */
export type SearchSource = (query: string) => SearchResult[];

/** Normaliza para comparar sin acentos ni mayúsculas (búsqueda tolerante en español). */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Fuente de módulos: filtra rutas reales por coincidencia de etiqueta (acento-insensible). */
export function searchModules(modules: SearchModule[], query: string): SearchResult[] {
  const q = normalizeText(query);
  if (!q) return [];
  return modules
    .filter((m) => normalizeText(m.label).includes(q))
    .map((m) => ({ id: `mod:${m.href}`, label: m.label, href: m.href, group: 'Módulos' }));
}

/** Ejecuta todas las fuentes en orden y concatena sus resultados. Consulta vacía ⇒ sin resultados. */
export function runSources(sources: SearchSource[], query: string): SearchResult[] {
  if (!normalizeText(query)) return [];
  return sources.flatMap((source) => source(query));
}
