/**
 * DATA-001 · Utilidades puras del importador ELIZAGRO.
 *
 * - IDs DETERMINISTAS (uuid v5) derivados de la llave natural, para que re-correr
 *   el importador reutilice los mismos IDs (idempotencia a nivel de fila hija).
 * - Slug para correos/áreas.
 * - Registro de NOMBRES DESCARTADOS: la regla DATA-001 prohíbe guardar nombres de
 *   personas. Cada vez que el parser ve un posible nombre lo registra aquí (en
 *   memoria, NUNCA se escribe en BD) y la verificación final asegura que ninguno
 *   de esos textos quedó persistido.
 * - Contadores de reporte.
 */
import { createHash } from 'node:crypto';

/** Namespace fijo del importador (uuid aleatorio, constante). */
const NS = 'e1f2a3b4-0c0d-4e5f-8a9b-d0c1e2f3a4b5';

/**
 * UUID v5 determinista a partir de `NS` + las partes dadas. Mismo input ⇒ mismo
 * UUID, estable entre corridas y entre máquinas.
 */
export function detUuid(...parts: Array<string | number>): string {
  const name = parts.map((p) => String(p)).join('|');
  const nsBytes = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const hash = createHash('sha1').update(nsBytes).update(Buffer.from(name, 'utf8')).digest();
  const bytes = Buffer.from(hash.subarray(0, 16));
  // Versión 5 y variante RFC 4122.
  bytes[6] = (bytes[6]! & 0x0f) | 0x50;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** slug minúsculo seguro para correo/clave: sin acentos, espacios → guion. */
export function slug(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/** Normaliza texto para comparar encabezados: minúsculas, sin acentos ni signos. */
export function norm(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Recorta y colapsa espacios; devuelve undefined si queda vacío. */
export function clean(v: unknown): string | undefined {
  if (v === null || v === undefined) return undefined;
  const s = String(v).replace(/\s+/g, ' ').trim();
  return s.length ? s : undefined;
}

/**
 * Registro en memoria de nombres de personas descartados. Nunca se persiste.
 * La verificación final usa `discardedNames()` para asegurar ausencia en BD.
 */
const discarded = new Set<string>();
export function discardName(name: string | undefined | null): void {
  const s = clean(name ?? undefined);
  // Heurística mínima para no inflar con basura: al menos un espacio o 3 letras.
  if (s && s.length >= 3) discarded.add(s);
}
export function discardedNames(): string[] {
  return [...discarded];
}

/** Acumulador de conteos por entidad para el reporte final. */
export class Report {
  readonly created: Record<string, number> = {};
  readonly updated: Record<string, number> = {};
  readonly skipped: Record<string, number> = {};
  readonly warnings: string[] = [];

  bump(kind: 'created' | 'updated' | 'skipped', entity: string, n = 1): void {
    const bag = this[kind];
    bag[entity] = (bag[entity] ?? 0) + n;
  }
  warn(message: string): void {
    this.warnings.push(message);
  }
  /** Total creado+actualizado para una entidad (filas efectivas). */
  total(entity: string): number {
    return (this.created[entity] ?? 0) + (this.updated[entity] ?? 0);
  }
}
