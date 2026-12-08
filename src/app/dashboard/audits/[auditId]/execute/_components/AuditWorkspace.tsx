'use client';

/**
 * AUDIT-005 — Workspace UNIVERSAL de ejecución de auditoría (orquestador cliente).
 * ISO 9001 es sólo el contenido (FrameworkVersion); este componente no conoce la
 * norma. Expone lo resuelto por AUDIT-001..004 (snapshots inmutables, checklist,
 * scoring progreso≠cumplimiento, evidencia, hallazgos, CAPA, cierre) en una UX
 * profesional. La fuente de verdad es el servidor: tras cada acción se hace
 * router.refresh() (vía WorkspaceActionForm); no hay estado de dominio paralelo ni
 * UI optimista que sobrescriba en silencio (§28/§29).
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AuditStatusBadge, auditTypeLabel } from '../../../_components/AuditBits';
import { ProgressMeter } from '../../../../_components/ui-kit';
import { PageHeader } from '../../../../_components/ui';
import { fmtDate, type AuditWorkspaceData, type WorkspaceTab } from './workspace-shared';
import { AuditExecutiveSummary } from './AuditExecutiveSummary';
import { AuditSectionNav } from './AuditSectionNav';
import { AuditRequirementCard } from './AuditRequirementCard';
import { AuditFindingDrawer } from './AuditFindingDrawer';
import { AuditStateActions } from './AuditStateActions';
import { AuditFindingsView, AuditEvidenceView, AuditPendingView } from './AuditListViews';

const RESULT_FILTERS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'no_evaluado', label: 'Pendientes' },
  { value: 'conforme', label: 'Conforme' },
  { value: 'parcial', label: 'Parcial' },
  { value: 'no_conforme', label: 'No conforme' },
  { value: 'no_aplica', label: 'No aplica' },
];

export function AuditWorkspace({ data }: { data: AuditWorkspaceData }) {
  const { audit, framework } = data;

  const allRequirements = useMemo(
    () => data.sections.flatMap((s) => s.requirements),
    [data.sections],
  );

  const [tab, setTab] = useState<WorkspaceTab>('summary');
  const [selectedId, setSelectedId] = useState<string | null>(
    allRequirements[0]?.snapshotId ?? null,
  );
  const [query, setQuery] = useState('');
  const [resultFilter, setResultFilter] = useState('all');
  const [drawerFindingId, setDrawerFindingId] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);

  const q = query.trim().toLowerCase();
  const matchReq = (code: string, title: string) =>
    !q || code.toLowerCase().includes(q) || title.toLowerCase().includes(q);
  const passFilter = (result: string) => resultFilter === 'all' || result === resultFilter;

  // Secciones filtradas para el índice (no afecta la tarjeta seleccionada).
  const filteredSections = useMemo(
    () =>
      data.sections
        .map((s) => ({
          ...s,
          requirements: s.requirements.filter(
            (r) => matchReq(r.requirementCode, r.requirementTitle) && passFilter(r.result),
          ),
        }))
        .filter((s) => s.requirements.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.sections, q, resultFilter],
  );

  const selected = useMemo(
    () => allRequirements.find((r) => r.snapshotId === selectedId) ?? null,
    [allRequirements, selectedId],
  );

  const evidenceByReq = (code: string | null) =>
    data.evidence.filter((e) => code != null && e.requirementCode === code);
  const findingsByReq = (code: string | null) =>
    data.findings.filter((f) => code != null && f.requirementCode === code);

  const filteredFindings = useMemo(
    () =>
      data.findings.filter(
        (f) => !q || f.folio.toLowerCase().includes(q) || f.title.toLowerCase().includes(q),
      ),
    [data.findings, q],
  );
  const filteredEvidence = useMemo(
    () =>
      data.evidence.filter(
        (e) =>
          !q ||
          e.description.toLowerCase().includes(q) ||
          (e.requirementCode ?? '').toLowerCase().includes(q),
      ),
    [data.evidence, q],
  );
  const pendingRequirements = useMemo(
    () =>
      allRequirements.filter(
        (r) => r.result === 'no_evaluado' && matchReq(r.requirementCode, r.requirementTitle),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allRequirements, q],
  );

  const drawerFinding = data.findings.find((f) => f.id === drawerFindingId) ?? null;

  const selectRequirement = (snapshotId: string) => {
    setSelectedId(snapshotId);
    setTab('requirements');
    setNavOpen(false);
  };

  const plannedDate = fmtDate(audit.plannedDate);
  const startedAt = fmtDate(audit.startedAt);
  const endedAt = fmtDate(audit.endedAt);

  const tabs: ReadonlyArray<{ key: WorkspaceTab; label: string; count?: number }> = [
    { key: 'summary', label: 'Resumen' },
    { key: 'requirements', label: 'Requisitos', count: data.totals.requirements },
    { key: 'findings', label: 'Hallazgos', count: data.totals.openFindings },
    { key: 'evidence', label: 'Evidencia', count: data.totals.evidence },
    { key: 'pending', label: 'Pendientes', count: data.totals.pending },
  ];

  const showSearch =
    tab === 'requirements' || tab === 'findings' || tab === 'evidence' || tab === 'pending';
  const showResultFilter = tab === 'requirements' || tab === 'pending';

  return (
    <main className="container aw">
      <p>
        <Link href={`/dashboard/audits/${audit.id}`}>← Volver a la auditoría</Link>
      </p>

      {/* §3 — Encabezado de auditoría */}
      <PageHeader
        title={audit.title}
        subtitle={`${audit.folio} · Modo ejecución`}
        actions={
          <>
            <AuditStatusBadge status={audit.status} />
            {/* AUDIT-007 — Informe formal (vista previa; imprimir/PDF desde la ruta). Siempre permitido. */}
            <a
              className="button button--ghost"
              href={`/dashboard/audits/${audit.id}/report?print=0`}
              target="_blank"
              rel="noopener"
            >
              Reporte formal
            </a>
          </>
        }
      />

      <section className="aw-header" aria-label="Datos de la auditoría">
        <dl className="aw-header__facts">
          <div>
            <dt>Marco</dt>
            <dd>
              {framework.name ?? 'Marco no identificado'}
              {framework.versionLabel ? ` · versión ${framework.versionLabel}` : ''}
            </dd>
          </div>
          <div>
            <dt>Tipo</dt>
            <dd>{auditTypeLabel(audit.auditType)}</dd>
          </div>
          <div>
            <dt>Sitio</dt>
            <dd>{audit.siteName ?? 'No especificado'}</dd>
          </div>
          <div>
            <dt>Auditor líder</dt>
            <dd>{audit.leadAuditorName ?? 'No asignado'}</dd>
          </div>
          <div>
            <dt>Área / proceso</dt>
            <dd>{audit.area ?? audit.process ?? 'Alcance general'}</dd>
          </div>
          <div>
            <dt>Fechas</dt>
            <dd>
              {startedAt
                ? `Inicio ${startedAt}${endedAt ? ` · Fin ${endedAt}` : ''}`
                : plannedDate
                  ? `Planeada ${plannedDate}`
                  : 'Sin fecha programada'}
            </dd>
          </div>
        </dl>
        {data.score && (
          <div className="aw-header__meters">
            <ProgressMeter label="Progreso" value={data.score.overall.progressPct} tone="info" />
            {data.hasCompliance && data.score.overall.compliancePct !== null && (
              <ProgressMeter label="Cumplimiento" value={data.score.overall.compliancePct} />
            )}
          </div>
        )}
      </section>

      {audit.readOnly && (
        <p className="aw-note aw-note--info" role="note">
          Esta auditoría está en solo lectura ({audit.statusLabel}); no admite cambios de
          evaluación.
        </p>
      )}
      {data.integrityError && (
        <p className="aw-note aw-note--danger" role="alert">
          {data.integrityError}
        </p>
      )}

      <AuditStateActions
        auditId={audit.id}
        transitions={data.availableTransitions}
        canAct={data.perms.canAct}
      />

      {/* Pestañas */}
      <div className="aw-tabs" role="tablist" aria-label="Vistas del workspace">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`aw-tab${tab === t.key ? ' is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {typeof t.count === 'number' && <span className="aw-tab__count">{t.count}</span>}
          </button>
        ))}
      </div>

      {showSearch && (
        <div className="aw-toolbar">
          <label className="aw-search">
            <span className="sr-only">Buscar en la auditoría</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por código o título…"
            />
          </label>
          {showResultFilter && (
            <label className="aw-filter">
              <span className="field__label">Resultado</span>
              <select value={resultFilter} onChange={(e) => setResultFilter(e.target.value)}>
                {RESULT_FILTERS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      {/* Cuerpo por pestaña */}
      {tab === 'summary' && (
        <AuditExecutiveSummary data={data} onSelectRequirement={selectRequirement} />
      )}

      {tab === 'requirements' &&
        (allRequirements.length === 0 ? (
          <p className="aw-note aw-note--info">
            La auditoría aún no está preparada: genera el checklist desde la preparación.
          </p>
        ) : (
          <div className="aw-layout">
            <aside className={`aw-layout__nav${navOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="aw-navtoggle"
                aria-expanded={navOpen}
                onClick={() => setNavOpen((v) => !v)}
              >
                {navOpen ? 'Ocultar índice' : 'Mostrar índice'}
              </button>
              <AuditSectionNav
                sections={filteredSections}
                selectedSnapshotId={selectedId}
                onSelect={selectRequirement}
              />
            </aside>
            <div className="aw-layout__main">
              {selected ? (
                <AuditRequirementCard
                  auditId={audit.id}
                  requirement={selected}
                  evidence={evidenceByReq(selected.requirementCode)}
                  findings={findingsByReq(selected.requirementCode)}
                  canAct={data.perms.canAct}
                  onOpenFinding={setDrawerFindingId}
                />
              ) : (
                <p className="aw-note aw-note--info">
                  Selecciona un requisito en el índice para comenzar.
                </p>
              )}
            </div>
          </div>
        ))}

      {tab === 'findings' && (
        <AuditFindingsView
          findings={filteredFindings}
          summary={data.findingSummary}
          attention={data.attention}
          onOpenFinding={setDrawerFindingId}
        />
      )}
      {tab === 'evidence' && <AuditEvidenceView evidence={filteredEvidence} />}
      {tab === 'pending' && (
        <AuditPendingView requirements={pendingRequirements} onSelect={selectRequirement} />
      )}

      <AuditFindingDrawer
        finding={drawerFinding}
        canAct={data.perms.canAct}
        onClose={() => setDrawerFindingId(null)}
      />
    </main>
  );
}
