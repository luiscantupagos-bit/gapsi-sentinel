/**
 * DATA-001 · Importador ELIZAGRO (CLI).
 *
 *   tsx scripts/import-elizagro/index.ts --inspect     # solo lista hojas/encabezados
 *   tsx scripts/import-elizagro/index.ts --dry-run      # solo conteos, sin tocar BD
 *   tsx scripts/import-elizagro/index.ts                # carga real (idempotente)
 *
 * Seguridad:
 * - Lee fuentes de ELIZAGRO_SRC (fuera del repo). Nunca escribe datos en el repo.
 * - Rechaza correr contra una BD remota salvo --allow-remote explícito (PASO 4 es
 *   carga LOCAL; la carga remota requiere tu autorización).
 */
import {
  EXPECTED,
  ORG_NAME,
  SRC_CONCENTRADO_NC,
  SRC_INFORME_AUDITORIA,
  SRC_LISTAS_COMPLETADAS,
  SRC_LISTA_MAESTRA,
} from './config';
import { disconnect } from './lib/prisma';
import { Report, discardedNames, norm } from './lib/util';
import {
  findSourceFile,
  readDocxParagraphs,
  readWorkbook,
  readZipEntries,
  sourceRoot,
} from './lib/sources';
import { seedOrganization } from './domain/org';
import { importDocuments, parseListaMaestra } from './domain/documents';
import { importFiles } from './domain/files';
import { extractFindingTexts, importAudit } from './domain/audit';
import { importSupplierNc } from './domain/supplierNc';
import { verifyDatabase } from './domain/verify';

interface Args {
  dryRun: boolean;
  inspect: boolean;
  allowRemote: boolean;
}

function parseArgs(argv: string[]): Args {
  return {
    dryRun: argv.includes('--dry-run'),
    inspect: argv.includes('--inspect'),
    allowRemote: argv.includes('--allow-remote'),
  };
}

function isLocalDb(): boolean {
  const url = process.env.DATABASE_URL ?? '';
  return (
    /@(localhost|127\.0\.0\.1|\[::1\]|::1|postgres(-elizagro)?)[:/]/i.test(url) ||
    /@(localhost|127\.0\.0\.1|\[::1\])/i.test(url)
  );
}

async function inspect(): Promise<void> {
  console.log(`ELIZAGRO_SRC = ${sourceRoot()}`);
  for (const f of [SRC_LISTA_MAESTRA, SRC_CONCENTRADO_NC]) {
    const file = findSourceFile(f);
    console.log(`\n== ${f} ==`);
    if (!file) {
      console.log('  NO ENCONTRADO');
      continue;
    }
    const tables = await readWorkbook(file);
    for (const t of tables) {
      console.log(`  hoja "${t.sheet}" filas=${t.rows.length}`);
      console.log(`    encabezados: ${t.headers.filter(Boolean).join(' | ')}`);
    }
  }
  const informe = findSourceFile(SRC_INFORME_AUDITORIA);
  console.log(`\n== ${SRC_INFORME_AUDITORIA} ==`);
  if (informe) {
    const paras = await readDocxParagraphs(informe);
    const texts = extractFindingTexts(paras);
    console.log(`  párrafos=${paras.length} · hallazgos detectados=${texts.size}`);
  } else {
    console.log('  NO ENCONTRADO');
  }
  const listas = findSourceFile(SRC_LISTAS_COMPLETADAS);
  console.log(`\n== ${SRC_LISTAS_COMPLETADAS} ==`);
  if (listas) {
    const entries = await readZipEntries(listas);
    console.log(`  entradas=${entries.filter((e) => !e.isDir).length}`);
  } else {
    console.log('  NO ENCONTRADO');
  }
}

async function dryRun(): Promise<void> {
  console.log(`ELIZAGRO_SRC = ${sourceRoot()}`);
  const docs = await parseListaMaestra();
  console.log('\n== Lista maestra (parseo, sin BD) ==');
  for (const [sheet, n] of Object.entries(docs.perSheet)) console.log(`  ${sheet}: ${n}`);
  console.log(
    `  internos=${docs.counts.internos} (esp ${EXPECTED.internos}) · externos=${docs.counts.externos} (esp ${EXPECTED.externos}) · registros electrónicos=${docs.counts.registrosElectronicos} (esp ${EXPECTED.registrosElectronicos})`,
  );

  const ncFile = findSourceFile(SRC_CONCENTRADO_NC);
  console.log('\n== Concentrado NC proveedores ==');
  if (ncFile) {
    const tables = await readWorkbook(ncFile);
    for (const t of tables) {
      if (norm(t.sheet).includes('reportes')) console.log(`  ${t.sheet}: ${t.rows.length}`);
    }
  } else console.log('  NO ENCONTRADO');

  const informe = findSourceFile(SRC_INFORME_AUDITORIA);
  console.log('\n== Auditoría ==');
  console.log(`  informe: ${informe ? 'encontrado' : 'NO ENCONTRADO'}`);
  console.log(`  hallazgos a crear=${EXPECTED.hallazgos} · CAPA (NC)=${EXPECTED.capas}`);
}

async function runImport(allowRemote: boolean): Promise<void> {
  if (!isLocalDb() && !allowRemote) {
    throw new Error(
      'DATABASE_URL no parece local. PASO 4 es carga LOCAL. Usa --allow-remote solo con autorización explícita.',
    );
  }
  console.log(`Importando ELIZAGRO desde ${sourceRoot()} → BD local…`);
  const report = new Report();

  await seedOrganization(report);
  const parsed = await importDocuments(report);
  const files = await importFiles(parsed.docs, report);
  const audit = await importAudit(report);
  const supplier = await importSupplierNc(report);
  const verify = await verifyDatabase(discardedNames());

  console.log(`\n=== Resumen de carga (${ORG_NAME}) ===`);
  console.log('Creados:', report.created);
  console.log('Actualizados:', report.updated);
  console.log('Omitidos:', report.skipped);

  console.log('\n--- Verificación de conteos ---');
  for (const c of verify.counts) {
    const exp = c.expected !== undefined ? ` (esperado ${c.expected})` : '';
    console.log(`  ${c.ok ? 'OK ' : '!! '}${c.entity}: ${c.actual}${exp}`);
  }

  console.log('\n--- Archivos ---');
  console.log(`  adjuntados=${files.attached} · versiones obsoletas=${files.obsoleteVersions}`);
  console.log(`  documentos sin archivo=${files.docsWithoutFile.length}`);
  if (files.docsWithoutFile.length)
    console.log(`    [${files.docsWithoutFile.slice(0, 120).join(', ')}]`);
  console.log(`  archivos sin documento=${files.filesWithoutDoc.length}`);
  if (files.filesWithoutDoc.length)
    for (const n of files.filesWithoutDoc.slice(0, 120)) console.log(`    · ${n}`);

  console.log('\n--- Nombres de persona en BD ---');
  console.log(
    `  nombres descartados escaneados=${verify.namesScanned} · coincidencias en BD=${verify.nameHits.length}`,
  );
  if (verify.nameHits.length)
    console.log('  !! HAY NOMBRES EN BD:', JSON.stringify(verify.nameHits));

  console.log('\n--- Auditoría ---');
  console.log(
    `  hallazgos=${audit.findings} · CAPA=${audit.capas} · listas completadas (entradas)=${audit.listasEntries}`,
  );
  console.log(`  eventos NC proveedores=${supplier.events}`);

  if (report.warnings.length) {
    console.log('\n--- Avisos ---');
    for (const w of report.warnings) console.log(`  - ${w}`);
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  try {
    if (args.inspect) await inspect();
    else if (args.dryRun) await dryRun();
    else await runImport(args.allowRemote);
  } finally {
    await disconnect();
  }
}

main().catch((err) => {
  console.error('\nERROR:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
