/**
 * AUDIT-007 — Renderer PURO del informe formal de auditoría (sin BD).
 *
 * Cubre (§29): marca de agua BORRADOR vs sin marca, no_score (no inventa
 * cumplimiento) vs con puntuación, orden de secciones preservado, hallazgos,
 * CAPA relacionadas (incluye marca de inconsistencia + advertencias de
 * integridad), nota de continuidad de acciones abiertas, y la estructura
 * `.doc-render` con una tabla por sección (contrato del motor de páginas).
 */
import { describe, expect, it } from 'vitest';
import { renderAuditReportHtml, type AuditFormalReportData } from '@/features/audits/audit-report';

function baseData(overrides: Partial<AuditFormalReportData> = {}): AuditFormalReportData {
  return {
    organizationName: 'ACME Alimentos',
    organizationLogoUrl: null,
    watermark: null,
    generatedAtLabel: '2026-01-10',
    audit: {
      folio: 'AUD-2026-0001',
      title: 'Auditoría interna de calidad',
      auditTypeLabel: 'Interna',
      statusLabel: 'Completada',
      objective: 'Verificar el SGC',
      scope: 'Planta 1',
      criteria: 'ISO 9001',
      area: 'Calidad',
      process: 'Compras',
      siteName: 'Sitio Norte',
      leadAuditorName: 'Ana López',
      plannedDate: '2026-01-01',
      startedAt: '2026-01-05',
      endedAt: '2026-01-06',
      frameworkName: 'ISO 9001 (muestra)',
      frameworkCode: 'ISO9001-LIKE',
      versionLabel: 'muestra-2015',
    },
    team: [{ name: 'Ana López', roleLabel: 'Auditor líder', area: 'Calidad' }],
    summary: {
      hasCompliance: true,
      progressPct: 100,
      compliancePct: 83,
      requirements: 3,
      evaluated: 3,
      pending: 0,
      notApplicable: 0,
      conforming: 2,
      partial: 1,
      nonConforming: 0,
      criticalUnmet: 0,
      riskLabel: 'Moderado',
    },
    sections: [
      {
        code: '5',
        title: 'Liderazgo',
        requirements: 1,
        evaluated: 1,
        pending: 0,
        compliancePct: 100,
        nonConforming: 0,
        observations: 0,
      },
      {
        code: '8',
        title: 'Operación',
        requirements: 2,
        evaluated: 2,
        pending: 0,
        compliancePct: 75,
        nonConforming: 1,
        observations: 1,
      },
    ],
    requirements: [
      {
        sectionCode: '5',
        code: '5.1',
        title: 'Compromiso de la dirección',
        resultLabel: 'Conforme',
        comment: null,
        foundEvidence: 'Actas',
        fieldVerification: false,
        lastEvaluatedAt: '2026-01-05',
        lastEvaluatedBy: 'Ana López',
      },
    ],
    findings: [
      {
        folio: 'HAL-2026-0001',
        requirementCode: '8.4',
        classificationLabel: 'No conformidad menor',
        severityLabel: 'Media',
        description: 'Proveedor sin reevaluación',
        objectiveEvidence: 'Expediente incompleto',
        statusLabel: 'Abierto',
        capaFolio: 'CAPA-2026-0001',
        capaStatusLabel: 'En implementación',
      },
    ],
    evidence: [
      {
        typeLabel: 'document',
        description: 'Acta de revisión',
        source: 'Dirección',
        requirementCode: '5.1',
        reference: 'Documento vinculado',
        addedBy: null,
        addedAt: '2026-01-05',
      },
    ],
    capas: [
      {
        capaFolio: 'CAPA-2026-0001',
        findingFolio: 'HAL-2026-0001',
        statusLabel: 'En implementación',
        ownerName: 'Luis P.',
        dueDate: '2026-02-01',
        effectivenessLabel: null,
        inconsistent: false,
      },
    ],
    conclusions: {
      executiveSummary: 'En general conforme.',
      conclusion: 'Se recomienda seguimiento a compras.',
      followUpRequired: true,
    },
    openItemsNote: true,
    integrityWarnings: [],
    ...overrides,
  };
}

describe('AUDIT-007 · renderAuditReportHtml', () => {
  it('emite la estructura .doc-render con las 8 secciones y el encabezado', () => {
    const html = renderAuditReportHtml(baseData());
    expect(html).toContain('class="doc-render');
    expect(html).toContain('audit-report');
    expect(html).toContain('INFORME DE AUDITORÍA');
    expect(html).toContain('AUD-2026-0001');
    for (const h of [
      '1. Identificación',
      '2. Resumen ejecutivo',
      '3. Resultados por sección',
      '4. Detalle de requisitos',
      '5. Hallazgos',
      '6. Evidencia',
      '7. CAPA relacionadas',
      '8. Conclusiones',
    ]) {
      expect(html).toContain(h);
    }
  });

  it('NO imprime marca de agua cuando la auditoría está cerrada (watermark=null)', () => {
    const html = renderAuditReportHtml(baseData({ watermark: null }));
    expect(html).not.toContain('BORRADOR — NO CONTROLADO');
  });

  it('imprime marca de agua BORRADOR cuando watermark=draft', () => {
    const html = renderAuditReportHtml(baseData({ watermark: 'draft' }));
    expect(html).toContain('BORRADOR — NO CONTROLADO');
  });

  it('con puntuación: muestra cumplimiento y banda de riesgo', () => {
    const html = renderAuditReportHtml(baseData());
    expect(html).toContain('Cumplimiento');
    expect(html).toContain('83%');
    expect(html).toContain('Moderado');
  });

  it('no_score: no inventa cumplimiento, sólo progreso', () => {
    const html = renderAuditReportHtml(
      baseData({
        summary: {
          ...baseData().summary,
          hasCompliance: false,
          compliancePct: null,
          riskLabel: null,
        },
      }),
    );
    expect(html).toContain('El marco no define puntuación de cumplimiento');
    expect(html).not.toContain('Banda de riesgo');
  });

  it('preserva el orden de las secciones tal como las entrega el builder', () => {
    const html = renderAuditReportHtml(baseData());
    const i5 = html.indexOf('5 · Liderazgo');
    const i8 = html.indexOf('8 · Operación');
    expect(i5).toBeGreaterThan(-1);
    expect(i8).toBeGreaterThan(i5);
  });

  it('renderiza hallazgos con su CAPA, y la nota de continuidad si hay abiertos', () => {
    const html = renderAuditReportHtml(baseData());
    expect(html).toContain('HAL-2026-0001');
    expect(html).toContain('CAPA-2026-0001');
    expect(html).toContain('Las acciones correctivas pueden continuar posteriormente');
  });

  it('marca la CAPA inconsistente y lista advertencias de integridad sin inventar datos', () => {
    const html = renderAuditReportHtml(
      baseData({
        capas: [
          {
            capaFolio: 'CAPA-2026-0009',
            findingFolio: 'HAL-2026-0002',
            statusLabel: 'Borrador',
            ownerName: null,
            dueDate: null,
            effectivenessLabel: null,
            inconsistent: true,
          },
        ],
        integrityWarnings: ['Una CAPA referencia un hallazgo distinto (relación inconsistente).'],
      }),
    );
    expect(html).toContain('CAPA-2026-0009 ⚠');
    expect(html).toContain('relación inconsistente');
  });

  it('escapa HTML en los campos para evitar inyección en el documento', () => {
    const html = renderAuditReportHtml(
      baseData({
        audit: { ...baseData().audit, title: '<script>alert(1)</script>' },
      }),
    );
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('estados vacíos: sin hallazgos / sin evidencia / sin CAPA muestra textos neutros', () => {
    const html = renderAuditReportHtml(
      baseData({ findings: [], evidence: [], capas: [], openItemsNote: false }),
    );
    expect(html).toContain('Sin hallazgos registrados.');
    expect(html).toContain('Sin evidencia registrada.');
    expect(html).toContain('Sin CAPA originadas por esta auditoría.');
    expect(html).not.toContain('Las acciones correctivas pueden continuar posteriormente');
  });
});
