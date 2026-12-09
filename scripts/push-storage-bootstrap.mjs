/**
 * Empaqueta los archivos originales (DOCUMENTS_STORAGE_DIR local) en un ZIP y los
 * inserta como filas bytea en la tabla temporal `_storage_bootstrap` de la BD
 * destino (DATABASE_URL). El arranque de staging (railway-bootstrap-storage.mjs)
 * los extrae al volumen. Uso de una sola vez (DATA-001).
 *
 *   DATABASE_URL=<remoto> STORAGE_DIR=C:/ruta/eag-storage node scripts/push-storage-bootstrap.mjs
 *
 * Las entradas del ZIP son relativas a STORAGE_DIR, es decir `<org>/<archivo>`,
 * que coincide con el storageKey guardado en la BD.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';
import { PrismaClient } from '@prisma/client';

const STORAGE_DIR = process.env.STORAGE_DIR ?? 'C:/Users/PROPIETARIO/eag-storage';
const CHUNK = 4 * 1024 * 1024; // 4 MB por fila

async function walk(dir, base) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base)));
    else if (e.isFile()) out.push(full);
  }
  return out;
}

async function main() {
  const root = path.resolve(STORAGE_DIR);
  const files = await walk(root, root);
  if (files.length === 0) throw new Error(`Sin archivos en ${root}`);
  console.log(`Empaquetando ${files.length} archivos desde ${root}…`);

  const zip = new JSZip();
  for (const f of files) {
    const rel = path.relative(root, f).split(path.sep).join('/'); // posix: <org>/<archivo>
    zip.file(rel, await readFile(f), { date: new Date(0) });
  }
  const buf = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 1 },
  });
  console.log(`ZIP: ${(buf.length / 1024 / 1024).toFixed(1)} MB`);

  const prisma = new PrismaClient();
  try {
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS public._storage_bootstrap');
    await prisma.$executeRawUnsafe(
      'CREATE TABLE public._storage_bootstrap (seq int PRIMARY KEY, data bytea NOT NULL)',
    );
    let seq = 0;
    for (let off = 0; off < buf.length; off += CHUNK) {
      const chunk = buf.subarray(off, Math.min(off + CHUNK, buf.length));
      await prisma.$executeRawUnsafe(
        'INSERT INTO public._storage_bootstrap (seq, data) VALUES ($1, $2)',
        seq,
        Buffer.from(chunk),
      );
      seq += 1;
      process.stdout.write(`  fila ${seq} (${chunk.length} bytes)\r`);
    }
    const check = await prisma.$queryRawUnsafe(
      'SELECT count(*)::int AS n, sum(length(data))::bigint AS bytes FROM public._storage_bootstrap',
    );
    console.log(
      `\nInsertado: ${check[0].n} filas, ${check[0].bytes} bytes en _storage_bootstrap`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error('ERROR:', e);
  process.exit(1);
});
