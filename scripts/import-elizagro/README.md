# Importador ELIZAGRO (DATA-001)

Carga el Sistema de Gestión real de **ELIZAGRO** (ELIZONDO AGROALIMENTOS) en una
base de datos de Sentinel. **Solo código vive en el repo**; ningún dato de
ELIZAGRO se versiona (el repositorio es público).

## Reglas de datos

- Personas: **solo puestos**, nunca nombres de empleados. Los posibles nombres se
  descartan y la verificación comprueba que no quedaron en BD.
- Proveedores y clientes se guardan en BD tal como vienen; **no** se copian a logs
  ni al chat.
- Las fuentes se leen de `ELIZAGRO_SRC` (ruta local **fuera del repo**).
- Salidas/caché/archivos binarios → `storage/` y rutas ignoradas en `.gitignore`.

## Requisitos

- `ELIZAGRO_SRC` = carpeta local con las fuentes (ver abajo).
- `DATABASE_URL` = Postgres **local** con migraciones aplicadas (`prisma migrate deploy`).
- `DOCUMENTS_STORAGE_DIR` (opcional) = carpeta para los binarios; por defecto
  `./storage/documents`.

## Fuentes esperadas (bajo `ELIZAGRO_SRC`)

1. `FO-CAL-01.1 Lista maestra de documentos Rev02.xlsx`
   Hojas: `N1 Estratégicos`, `N2 Procedimientos`, `N3 Instructivos`, `N4 Formatos`,
   `N5 Especificaciones`, `Externos`, `Registros electrónicos`.
   Esperado: 309 internos (3/68/25/120/93), 39 externos, 24 registros electrónicos.
2. Carpeta `Sistema Documental Elizagro`: archivo principal de cada versión.
   Excluye `_temp`, `Respaldo versiones previas`, `Firmas SGC` y `.osts/.yaml/.json/.zip`.
3. `FO-CAL-20.2 Informe de auditoria AI-2026-01.docx` + `Listas completadas AI-2026-01.zip`
   → 1 auditoría (AI-2026-01, interna, 25/11/2026, 16/18 procesos), 24 hallazgos
   (H-01…H-24), 11 CAPA en borrador (NC → `audit_nc`).
4. `1. Concentrado de No Conformidades a Proveedores.xlsx`
   Hojas `Reportes 2026` (112) y `Reportes 2025` (33) → `quality_events` (NC a
   proveedor; clasificación calidad/inocuidad).

## Uso

```bash
# 1) Inspección: lista hojas y encabezados reales (para ajustar alias si hace falta)
ELIZAGRO_SRC="/ruta/local/fuentes" tsx scripts/import-elizagro/index.ts --inspect

# 2) Dry-run: solo conteos, sin tocar la BD
ELIZAGRO_SRC="/ruta/local/fuentes" tsx scripts/import-elizagro/index.ts --dry-run

# 3) Carga real (idempotente) contra la BD LOCAL
ELIZAGRO_SRC="/ruta/local/fuentes" DATABASE_URL="postgresql://…@localhost:5432/…" \
  tsx scripts/import-elizagro/index.ts
```

- **Idempotente**: correrlo dos veces no duplica (upsert por `(organizationId, code)`
  en documentos; por `folio` en auditoría, hallazgos, CAPA y eventos; IDs
  deterministas en filas hijas).
- La carga contra una BD **remota** está bloqueada salvo `--allow-remote`
  (requiere autorización explícita; PASO 4 es local).

## Mapeo (resumen)

- Organización `ELIZAGRO`; sitios Almacén Central y Almacén de Cacahuate.
- Tipo: Política→`policy`, Manual→`manual`, Procedimiento→`procedure`,
  Instructivo/POES→`instruction`, Formato/Formulario/Libro electrónico→`form`,
  Especificación→`specification`, Plan HACCP→`plan`, Apoyo visual/Material de
  capacitación→`annex`, hoja Externos→`external` (origin `external`).
- Estatus: `En aprobación (RevNN)`→`in_review`, `Vigente`→`effective`, `Por crear`→`draft`.
- Código real (p. ej. `PR-CAL-01`) se respeta; se ajusta `document_code_counters`.
- Puestos corregidos (p. ej. `Gerente de Calidad e Inocuidad` →
  `Gerente de Aseguramiento y Control de Calidad e Inocuidad`). Un usuario por
  puesto, `display_name = puesto`, correo `<puesto-slug>@elizagro.demo`, sin
  contraseñas (dev auth existente). El puesto `Gerente de Aseguramiento…` = `owner`.
- Tema documental con colores Elizondo (`#4B5D2A/#2F3B1B/#6B3F1A/#A47037`).

## Ajuste de columnas

Los encabezados exactos de los xlsx se confirman con `--inspect`. Si un encabezado
real no coincide con los alias, edítalos en `config.ts` (`COL`, `COL_NC`). No hace
falta tocar la lógica.
