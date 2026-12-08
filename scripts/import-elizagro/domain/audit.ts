/**
 * DATA-001 · Auditoría interna AI-2026-01.
 *
 * 1 auditoría (interna, 25/11/2026, 16 de 18 procesos) + 24 hallazgos H-01…H-24
 * con las bandas de clasificación de la orden. Cada NC (11) genera una CAPA en
 * borrador (source_type audit_nc) ligada al hallazgo. Equipo y responsables: SOLO
 * puesto; cualquier nombre de persona en el informe se descarta.
 */
import {
  AUDIT,
  EXPECTED,
  ORG_ID,
  SITES,
  SRC_INFORME_AUDITORIA,
  SRC_LISTAS_COMPLETADAS,
  findingClassification,
  isNonConformity,
} from '../config';
import { prisma } from '../lib/prisma';
import { Report, clean, detUuid, discardName } from '../lib/util';
import { findSourceFile, readDocxParagraphs, readZipEntries } from '../lib/sources';

interface FindingText {
  title: string;
  requirement?: string;
  evidence?: string;
}

/** Severidad CAPA/hallazgo derivada de la clasificación. */
function severityFor(classification: string): string {
  if (classification === 'major_nc') return 'high';
  if (classification === 'minor_nc') return 'medium';
  return 'low';
}

/**
 * Extrae, best-effort, el texto de cada hallazgo H-01…H-24 del informe .docx.
 * El layout exacto no se conoce de antemano; este extractor segmenta por el
 * marcador "H-0N"/"Hallazgo N" y captura requisito (ISO) y evidencia objetiva.
 * Ajustable en PASO 4 contra el archivo real. Descarta posibles nombres propios.
 */
export function extractFindingTexts(paragraphs: string[]): Map<number, FindingText> {
  const map = new Map<number, FindingText>();
  const markers: Array<{ n: number; idx: number }> = [];
  paragraphs.forEach((p, idx) => {
    const m = /\bH[-\s]?0*(\d{1,2})\b/.exec(p);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 24 && !markers.find((x) => x.n === n)) markers.push({ n, idx });
    }
  });
  markers.sort((a, b) => a.idx - b.idx);
  for (let i = 0; i < markers.length; i++) {
    const { n, idx } = markers[i]!;
    const end = i + 1 < markers.length ? markers[i + 1]!.idx : paragraphs.length;
    const block = paragraphs.slice(idx, end).join(' ');
    const isoMatch = /(ISO\s*\d{3,5}[:\-\s\d.]*|\b\d{1,2}\.\d{1,2}(?:\.\d{1,2})?\b)/.exec(block);
    const evMatch = /(evidencia[^.]*\.)/i.exec(block);
    const title = clean(block.slice(0, 160)) ?? `Hallazgo H-${String(n).padStart(2, '0')}`;
    map.set(n, {
      title,
      requirement: isoMatch ? clean(isoMatch[1]) : undefined,
      evidence: evMatch ? clean(evMatch[1]) : undefined,
    });
  }
  return map;
}

/** Extrae puestos de auditor del informe (scrubbing de nombres). Best-effort. */
function extractAuditorPuestos(paragraphs: string[]): string[] {
  const puestos = new Set<string>();
  for (const p of paragraphs) {
    const m =
      /(auditor l[ií]der|auditor interno|coordinador[^,.]*calidad[^,.]*|gerente[^,.]*calidad[^,.]*)/i.exec(
        p,
      );
    if (m) {
      const t = clean(m[1]);
      if (t) puestos.add(t);
    }
    // Patrón "Nombre Apellido (Puesto)" → descartar el nombre, conservar puesto.
    const named = /([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)\s*\(([^)]+)\)/.exec(p);
    if (named) {
      discardName(named[1]);
    }
  }
  return [...puestos];
}

export interface AuditResult {
  findings: number;
  capas: number;
  teamPuestos: number;
  listasEntries: number;
}

export async function importAudit(report: Report): Promise<AuditResult> {
  const db = prisma();
  const year = Number(AUDIT.date.slice(0, 4));
  const auditDate = new Date(AUDIT.date);

  // Fuentes (texto best-effort; si faltan, se avisa pero la estructura se crea).
  let findingTexts = new Map<number, FindingText>();
  let teamPuestos: string[] = [];
  const informe = findSourceFile(SRC_INFORME_AUDITORIA);
  if (informe) {
    const paragraphs = await readDocxParagraphs(informe);
    findingTexts = extractFindingTexts(paragraphs);
    teamPuestos = extractAuditorPuestos(paragraphs);
  } else {
    report.warn(`No se encontró el informe de auditoría: ${SRC_INFORME_AUDITORIA}.`);
  }

  let listasEntries = 0;
  const listas = findSourceFile(SRC_LISTAS_COMPLETADAS);
  if (listas) {
    const entries = await readZipEntries(listas);
    listasEntries = entries.filter((e) => !e.isDir).length;
  } else {
    report.warn(`No se encontró el zip de listas completadas: ${SRC_LISTAS_COMPLETADAS}.`);
  }

  // Auditoría.
  const auditId = detUuid('audit', ORG_ID, AUDIT.folio);
  const existingAudit = await db.audit.findUnique({
    where: { organizationId_folio: { organizationId: ORG_ID, folio: AUDIT.folio } },
  });
  await db.audit.upsert({
    where: { organizationId_folio: { organizationId: ORG_ID, folio: AUDIT.folio } },
    update: {
      title: AUDIT.title,
      auditType: AUDIT.auditType,
      status: AUDIT.status,
      plannedDate: auditDate,
      startedAt: auditDate,
      endedAt: auditDate,
      followUpRequired: true,
      scope: `${AUDIT.processesAudited} de ${AUDIT.processesTotal} procesos`,
      metadata: { processesAudited: AUDIT.processesAudited, processesTotal: AUDIT.processesTotal },
    },
    create: {
      id: auditId,
      organizationId: ORG_ID,
      folio: AUDIT.folio,
      title: AUDIT.title,
      auditType: AUDIT.auditType,
      status: AUDIT.status,
      plannedDate: auditDate,
      startedAt: auditDate,
      endedAt: auditDate,
      followUpRequired: true,
      scope: `${AUDIT.processesAudited} de ${AUDIT.processesTotal} procesos`,
      metadata: { processesAudited: AUDIT.processesAudited, processesTotal: AUDIT.processesTotal },
    },
  });
  report.bump(existingAudit ? 'updated' : 'created', 'audits');

  await db.auditFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_ID, year } },
    update: { lastSeq: 1 },
    create: { organizationId: ORG_ID, year, lastSeq: 1 },
  });

  // Alcance: por sitio (2) + nota de procesos.
  for (const s of SITES) {
    const id = detUuid('auditscope', ORG_ID, AUDIT.folio, s.code);
    const existing = await db.auditScopeItem.findUnique({ where: { id } });
    await db.auditScopeItem.upsert({
      where: { id },
      update: { label: s.name },
      create: {
        id,
        organizationId: ORG_ID,
        auditId,
        kind: 'site',
        siteId: detUuid('site', ORG_ID, s.code),
        label: s.name,
      },
    });
    if (!existing) report.bump('created', 'audit_scope_items');
  }

  // Equipo auditor (solo puestos, si se extrajeron).
  for (const puesto of teamPuestos) {
    const userId = detUuid('user', `${puesto.toLowerCase()}@elizagro.demo`.replace(/\s+/g, '-'));
    const id = detUuid('auditteam', ORG_ID, AUDIT.folio, puesto);
    const existing = await db.auditTeamMember.findUnique({ where: { id } });
    // Nota: el usuario por puesto se crea en org.ts; aquí solo registramos el vínculo
    // si el puesto coincide con uno gestionado. Para puestos ad-hoc del informe,
    // se omite el team member para no crear usuarios no catalogados.
    void userId;
    if (!existing) report.bump('skipped', 'audit_team_members');
  }

  // Hallazgos H-01…H-24 + CAPA para NC.
  let capaSeq = 0;
  for (let n = 1; n <= EXPECTED.hallazgos; n++) {
    const classification = findingClassification(n);
    const folio = `${AUDIT.folio}-H${String(n).padStart(2, '0')}`;
    const text = findingTexts.get(n);
    const findingId = detUuid('finding', ORG_ID, folio);
    const title = text?.title ?? `Hallazgo ${folio}`;

    const nc = isNonConformity(classification);
    let capaId: string | undefined;
    if (nc) {
      capaSeq += 1;
      const capaFolio = `CAPA-${year}-${String(capaSeq).padStart(4, '0')}`;
      capaId = detUuid('capa', ORG_ID, capaFolio);
      const existingCapa = await db.capa.findUnique({
        where: { organizationId_folio: { organizationId: ORG_ID, folio: capaFolio } },
      });
      await db.capa.upsert({
        where: { organizationId_folio: { organizationId: ORG_ID, folio: capaFolio } },
        update: {
          title: `CAPA de ${folio}`,
          description: title,
          sourceType: 'audit_nc',
          status: 'draft',
          severity: severityFor(classification),
          findingId,
          detectedAt: auditDate,
          requirementBreached: text?.requirement,
          objectiveEvidence: text?.evidence,
        },
        create: {
          id: capaId,
          organizationId: ORG_ID,
          folio: capaFolio,
          year,
          title: `CAPA de ${folio}`,
          description: title,
          sourceType: 'audit_nc',
          status: 'draft',
          severity: severityFor(classification),
          findingId,
          detectedAt: auditDate,
          requirementBreached: text?.requirement,
          objectiveEvidence: text?.evidence,
        },
      });
      report.bump(existingCapa ? 'updated' : 'created', 'capas');
    }

    const existingFinding = await db.auditFinding.findUnique({
      where: { organizationId_folio: { organizationId: ORG_ID, folio } },
    });
    await db.auditFinding.upsert({
      where: { organizationId_folio: { organizationId: ORG_ID, folio } },
      update: {
        title,
        classification,
        severity: severityFor(classification),
        requirementBreached: text?.requirement,
        objectiveEvidence: text?.evidence,
        status: nc ? 'capa_open' : 'open',
        capaId,
        detectedAt: auditDate,
      },
      create: {
        id: findingId,
        organizationId: ORG_ID,
        folio,
        auditId,
        title,
        classification,
        severity: severityFor(classification),
        requirementBreached: text?.requirement,
        objectiveEvidence: text?.evidence,
        status: nc ? 'capa_open' : 'open',
        capaId,
        detectedAt: auditDate,
      },
    });
    report.bump(existingFinding ? 'updated' : 'created', 'audit_findings');
  }

  // Contadores de folio de hallazgo y CAPA.
  await db.auditFindingFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_ID, year } },
    update: { lastSeq: EXPECTED.hallazgos },
    create: { organizationId: ORG_ID, year, lastSeq: EXPECTED.hallazgos },
  });
  await db.capaFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_ID, year } },
    update: { lastSeq: capaSeq },
    create: { organizationId: ORG_ID, year, lastSeq: capaSeq },
  });

  if (capaSeq !== EXPECTED.capas)
    report.warn(`CAPA generadas: ${capaSeq} (esperado ${EXPECTED.capas}).`);

  return {
    findings: EXPECTED.hallazgos,
    capas: capaSeq,
    teamPuestos: teamPuestos.length,
    listasEntries,
  };
}
