/**
 * Bootstrap de archivos documentales en el volumen de STAGING (DATA-001).
 *
 * Extrae, UNA sola vez, los archivos originales que se cargaron como filas bytea
 * (tabla temporal `_storage_bootstrap`) hacia `DOCUMENTS_STORAGE_DIR`. Así los
 * binarios viajan por la MISMA base de datos (sin bucket ni herramientas extra en
 * la imagen) y no tocan el repositorio público.
 *
 * Es idempotente y NO bloquea el arranque:
 *  - Si existe el marcador en el volumen → no hace nada.
 *  - Si la tabla no existe (p. ej. despliegue demo) → no hace nada.
 *  - Cualquier error se registra pero termina con código 0 (la app igual arranca).
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE =
  process.env.DOCUMENTS_STORAGE_DIR ?? path.join(process.cwd(), 'storage', 'documents');
const MARKER = path.join(BASE, '.elizagro-bootstrap-done');

async function main() {
  if (existsSync(MARKER)) {
    console.log('[bootstrap-storage] marcador presente, nada que hacer');
    return;
  }
  const { PrismaClient } = await import('@prisma/client');
  const JSZip = (await import('jszip')).default;
  const prisma = new PrismaClient();
  try {
    const reg = await prisma.$queryRawUnsafe(
      "SELECT to_regclass('public._storage_bootstrap') AS t",
    );
    if (!reg?.[0]?.t) {
      console.log('[bootstrap-storage] sin tabla _storage_bootstrap, nada que hacer');
      return;
    }
    const rows = await prisma.$queryRawUnsafe(
      'SELECT seq, data FROM public._storage_bootstrap ORDER BY seq ASC',
    );
    if (!Array.isArray(rows) || rows.length === 0) {
      console.log('[bootstrap-storage] tabla vacía, nada que hacer');
      return;
    }
    const buf = Buffer.concat(rows.map((r) => Buffer.from(r.data)));
    console.log(`[bootstrap-storage] ${rows.length} fragmentos, ${buf.length} bytes`);
    const zip = await JSZip.loadAsync(buf);
    const entries = Object.values(zip.files).filter((f) => !f.dir);
    let n = 0;
    for (const f of entries) {
      const out = path.join(BASE, f.name);
      await mkdir(path.dirname(out), { recursive: true });
      await writeFile(out, await f.async('nodebuffer'));
      n += 1;
    }
    await mkdir(BASE, { recursive: true });
    await writeFile(MARKER, new Date().toISOString());
    console.log(`[bootstrap-storage] ${n} archivos escritos en ${BASE}`);
    // Libera espacio en la BD: la tabla temporal ya no se necesita.
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS public._storage_bootstrap');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error('[bootstrap-storage] ERROR (no bloquea el arranque):', e);
  process.exit(0);
});
