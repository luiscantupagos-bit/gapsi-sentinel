/**
 * DATA-001 · Configuración del importador ELIZAGRO.
 *
 * Constantes de mapeo tomadas LITERALMENTE de la orden de trabajo. Nada de datos
 * de ELIZAGRO vive aquí salvo nombres de catálogo públicos (organización, áreas,
 * puestos, sitios) que son estructura del SGC, no registros operativos.
 *
 * Las ALIAS DE COLUMNA son flexibles a propósito: los encabezados exactos de los
 * xlsx no se conocen hasta inspeccionar las fuentes (usa `--inspect`). Ajusta
 * aquí si un encabezado real no coincide; no hace falta tocar la lógica.
 */
import { detUuid, slug } from './lib/util';

/** Organización destino. ELIZAGRO SIEMPRE en mayúsculas. */
export const ORG_NAME = 'ELIZAGRO';
export const ORG_SLUG = 'elizagro';
export const ORG_ID = detUuid('org', ORG_SLUG);

/** Dominio ficticio para correos por puesto (no son buzones reales). */
export const EMAIL_DOMAIN = 'elizagro.demo';

/** Colores corporativos Elizondo para DocumentTheme. */
export const THEME = {
  primaryColor: '#4B5D2A',
  secondaryColor: '#A47037',
  accentColor: '#6B3F1A',
  headingColor: '#2F3B1B',
  textColor: '#1f2937',
  designId: 'c3-modern',
} as const;

/** Sitios de ELIZAGRO. */
export const SITES: ReadonlyArray<{ code: string; name: string }> = [
  { code: 'ALM-CEN', name: 'Almacén Central' },
  { code: 'ALM-CAC', name: 'Almacén de Cacahuate' },
];

/** Áreas válidas (owner_area). */
export const AREAS: readonly string[] = [
  'Dirección',
  'Calidad',
  'Almacén',
  'Compras',
  'Ventas',
  'Servicio y Atención a Clientes',
  'Logística',
  'Mantenimiento',
  'Recursos Humanos',
  'Administración y Finanzas',
];

/**
 * Mapa Tipo (texto de la lista maestra) → document_type del esquema.
 * Claves normalizadas (minúsculas sin acentos) para match tolerante.
 */
export const TYPE_MAP: Record<string, string> = {
  politica: 'policy',
  manual: 'manual',
  procedimiento: 'procedure',
  instructivo: 'instruction',
  poes: 'instruction',
  formato: 'form',
  formulario: 'form',
  forms: 'form',
  'libro electronico': 'form',
  'registro electronico': 'form',
  especificacion: 'specification',
  'plan haccp': 'plan',
  plan: 'plan',
  'apoyo visual': 'annex',
  'material de capacitacion': 'annex',
  externo: 'external',
  externos: 'external',
};

/** Estatus (texto lista maestra) → status del esquema. "En aprobación (RevNN)". */
export function mapStatus(raw: string | undefined): string {
  const s = (raw ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (/en aprobacion/.test(s) || /en revision/.test(s)) return 'in_review';
  if (/vigente/.test(s)) return 'effective';
  if (/por crear/.test(s)) return 'draft';
  if (/obsolet/.test(s)) return 'obsolete';
  return 'draft';
}

/**
 * Corrección de nombres de puesto antiguos de la lista maestra → puesto vigente.
 * (Regla DATA-001: solo puestos, nunca personas.)
 */
export const PUESTO_FIX: Record<string, string> = {
  'Gerente de Calidad e Inocuidad': 'Gerente de Aseguramiento y Control de Calidad e Inocuidad',
  'Coordinador de Calidad': 'Coordinador de Aseguramiento de Calidad e Inocuidad',
};

/** Puestos del área de Calidad (lista completa y vigente). */
export const CALIDAD_PUESTOS: readonly string[] = [
  'Gerente de Aseguramiento y Control de Calidad e Inocuidad',
  'Coordinador de Aseguramiento de Calidad e Inocuidad',
  'Coordinador de Control de Calidad e Inocuidad',
  'Analista de Calidad e Inocuidad',
  'Inspector de Calidad e Inocuidad',
  'Auxiliar de Aseguramiento de Calidad e Inocuidad',
];

/** Resto de puestos (dueños de documento de la lista maestra). */
export const OTROS_PUESTOS: readonly string[] = [
  'Director General',
  'Director de Operaciones',
  'Gerente de Almacén y Proyectos',
  'Gerente Administrativo',
  'Jefe de Recursos Humanos',
  'Jefe de Mantenimiento',
  'Supervisor de Almacén',
  'Jefe de Compras e Importación',
  'Jefe de Servicio y Atención a Clientes',
  'Coordinador de Ventas',
  'Jefe de Logística',
];

/** Puesto con rol `owner`. */
export const OWNER_PUESTO = 'Gerente de Aseguramiento y Control de Calidad e Inocuidad';

/** Todos los puestos conocidos de arranque (se amplían con los de la lista maestra). */
export const ALL_PUESTOS: readonly string[] = [...CALIDAD_PUESTOS, ...OTROS_PUESTOS];

/** Rol de membership por puesto. */
export function roleForPuesto(puesto: string): string {
  if (puesto === OWNER_PUESTO) return 'owner';
  if (/^gerente\b/i.test(puesto) || /^director\b/i.test(puesto)) return 'admin';
  if (/^(jefe|coordinador|supervisor)\b/i.test(puesto)) return 'evaluator';
  return 'viewer';
}

/** Normaliza un puesto crudo: aplica corrección de nombres antiguos. */
export function fixPuesto(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const t = raw.replace(/\s+/g, ' ').trim();
  return PUESTO_FIX[t] ?? t;
}

/** Correo ficticio por puesto. */
export function emailForPuesto(puesto: string): string {
  return `${slug(puesto)}@${EMAIL_DOMAIN}`;
}

/** Área (owner_area) a la que pertenece un puesto, best-effort. */
export function areaForPuesto(puesto: string): string | undefined {
  const p = puesto.toLowerCase();
  if (/calidad|inocuidad/.test(p)) return 'Calidad';
  if (/director/.test(p)) return 'Dirección';
  if (/almac/.test(p)) return 'Almacén';
  if (/compra|importaci/.test(p)) return 'Compras';
  if (/venta/.test(p)) return 'Ventas';
  if (/servicio|atenci/.test(p)) return 'Servicio y Atención a Clientes';
  if (/log[ií]stica/.test(p)) return 'Logística';
  if (/mantenimiento/.test(p)) return 'Mantenimiento';
  if (/recursos humanos|rh\b/.test(p)) return 'Recursos Humanos';
  if (/administ|financ/.test(p)) return 'Administración y Finanzas';
  return undefined;
}

/** ---- Fuentes esperadas (nombres de archivo y hojas) ---- */

export const SRC_LISTA_MAESTRA = 'FO-CAL-01.1 Lista maestra de documentos Rev02.xlsx';
export const SRC_INFORME_AUDITORIA = 'FO-CAL-20.2 Informe de auditoria AI-2026-01.docx';
export const SRC_LISTAS_COMPLETADAS = 'Listas completadas AI-2026-01.zip';
export const SRC_CONCENTRADO_NC = '1. Concentrado de No Conformidades a Proveedores.xlsx';
export const SRC_SISTEMA_DOCUMENTAL_DIR = 'Sistema Documental Elizagro';

/** Hojas internas de la lista maestra (nivel N1..N5) con su tipo por defecto. */
export const MASTER_SHEETS: ReadonlyArray<{
  sheet: string;
  level: string;
  defaultType: string;
  expected: number;
}> = [
  { sheet: 'N1 Estratégicos', level: 'N1', defaultType: 'policy', expected: 3 },
  { sheet: 'N2 Procedimientos', level: 'N2', defaultType: 'procedure', expected: 68 },
  { sheet: 'N3 Instructivos', level: 'N3', defaultType: 'instruction', expected: 25 },
  { sheet: 'N4 Formatos', level: 'N4', defaultType: 'form', expected: 120 },
  { sheet: 'N5 Especificaciones', level: 'N5', defaultType: 'specification', expected: 93 },
];
export const SHEET_EXTERNOS = 'Externos';
export const SHEET_REGISTROS_ELECTRONICOS = 'Registros electrónicos';

export const EXPECTED = {
  internos: 309,
  externos: 39,
  registrosElectronicos: 24,
  auditorias: 1,
  hallazgos: 24,
  capas: 11,
  eventos: 145,
} as const;

/** Alias de columnas de la lista maestra (encabezados normalizados). */
export const COL = {
  codigo: ['codigo', 'clave', 'codigo del documento', 'codigo documento'],
  titulo: ['nombre del documento', 'nombre', 'titulo', 'documento', 'descripcion del documento'],
  tipo: ['tipo', 'tipo de documento', 'tipo documento'],
  revision: ['revision', 'rev', 'no de revision', 'numero de revision'],
  estatus: ['estatus', 'estado', 'status'],
  area: ['area', 'area responsable', 'proceso', 'departamento'],
  responsable: [
    'responsable',
    'dueno',
    'dueno del documento',
    'puesto responsable',
    'elaboro',
    'responsable del documento',
  ],
  emision: ['fecha de emision', 'emision', 'fecha emision', 'vigente desde', 'fecha de vigencia'],
  proximaRevision: [
    'proxima revision',
    'fecha proxima revision',
    'revision programada',
    'proxima fecha de revision',
  ],
} as const;

/** Alias de columnas del Concentrado de NC a proveedores. */
export const COL_NC = {
  reporte: ['no de reporte', 'reporte', 'folio', 'no reporte', 'numero de reporte', 'no'],
  fecha: ['fecha', 'fecha de reporte', 'fecha del reporte', 'fecha deteccion'],
  proveedor: ['proveedor', 'nombre del proveedor'],
  descripcion: [
    'descripcion',
    'no conformidad',
    'descripcion de la no conformidad',
    'detalle',
    'hallazgo',
  ],
  clasificacion: ['clasificacion', 'tipo', 'calidad o inocuidad', 'clasificacion de la queja'],
  producto: ['producto', 'material', 'insumo'],
  lote: ['lote', 'no de lote'],
  cantidad: ['cantidad', 'cantidad afectada', 'kg'],
  severidad: ['severidad', 'criticidad'],
  estatus: ['estatus', 'estado', 'status'],
} as const;

/** Bandas de clasificación de los 24 hallazgos H-01…H-24. */
export function findingClassification(n: number): string {
  if (n <= 2) return 'major_nc'; // H-01..H-02
  if (n <= 11) return 'minor_nc'; // H-03..H-11
  if (n <= 17) return 'observation'; // H-12..H-17
  return 'improvement'; // H-18..H-24
}
/** Un hallazgo es NC (genera CAPA) si es major_nc o minor_nc. */
export function isNonConformity(classification: string): boolean {
  return classification === 'major_nc' || classification === 'minor_nc';
}

/** Metadatos de la auditoría AI-2026-01. */
export const AUDIT = {
  folio: 'AI-2026-01',
  title: 'Auditoría interna al Sistema de Gestión AI-2026-01',
  auditType: 'internal',
  date: '2026-11-25',
  processesAudited: 16,
  processesTotal: 18,
  status: 'completed',
} as const;
