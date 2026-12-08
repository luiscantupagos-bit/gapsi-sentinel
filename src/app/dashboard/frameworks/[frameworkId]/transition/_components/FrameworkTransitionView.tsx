'use client';

/**
 * AUDIT-008 — Vista UNIVERSAL de comparación de versiones de un marco (transition
 * mapping). No conoce ninguna norma: muestra lo que resuelve el motor puro.
 * SÓLO lectura: nada aquí muta auditorías/diagnósticos históricos.
 */
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader, StatCard } from '../../../../_components/ui';
import type {
  FrameworkComparison,
  TransitionChangeType,
  TransitionConfidence,
  TransitionImpact,
} from '@/features/audit-engine';

export const CHANGE_TYPE_LABEL: Record<TransitionChangeType, string> = {
  unchanged: 'Sin cambios',
  modified: 'Modificado',
  added: 'Agregado',
  removed: 'Eliminado',
  split: 'Dividido',
  merged: 'Fusionado',
  renumbered: 'Renumerado',
};

export const IMPACT_LABEL: Record<TransitionImpact, string> = {
  none: 'Ninguno',
  low: 'Bajo',
  medium: 'Medio',
  high: 'Alto',
};

/** §7 — separa Confirmado / Reportado / No verificado. */
export const CONFIDENCE_LABEL: Record<TransitionConfidence, string> = {
  confirmed: 'Confirmado',
  reviewed: 'Reportado',
  draft: 'No verificado',
};

export interface TransitionVersionOption {
  id: string;
  versionLabel: string | null;
  versionNumber: number;
  status: string;
  requirementCount: number;
}

interface TransitionProps {
  framework: { id: string; code: string; name: string };
  source: { id: string; versionLabel: string | null; status: string };
  target: { id: string; versionLabel: string | null; status: string };
  comparison: FrameworkComparison;
  hasCuratedMappings: boolean;
}

export function FrameworkTransitionView({
  framework,
  versions,
  transition,
  invalidReason,
  selectedFrom,
  selectedTo,
}: {
  framework: { id: string; code: string; name: string };
  versions: readonly TransitionVersionOption[];
  transition: TransitionProps | null;
  invalidReason: string | null;
  selectedFrom: string | null;
  selectedTo: string | null;
}) {
  const router = useRouter();
  const [from, setFrom] = useState(selectedFrom ?? versions[versions.length - 1]?.id ?? '');
  const [to, setTo] = useState(selectedTo ?? versions[0]?.id ?? '');

  const versionName = (v: TransitionVersionOption) =>
    `${v.versionLabel ?? `v${v.versionNumber}`} · ${v.requirementCount} requisitos${
      v.status === 'archived' ? ' (archivada)' : ''
    }`;

  const compare = () => {
    if (!from || !to) return;
    router.push(`/dashboard/frameworks/${framework.id}/transition?from=${from}&to=${to}`);
  };

  return (
    <main className="container ft">
      <PageHeader
        title="Comparación de versiones del marco"
        subtitle={`${framework.name} · ${framework.code}`}
      />

      {/* Selector de par de versiones (§3) */}
      <section className="ft-picker" aria-label="Seleccionar versiones a comparar">
        <label className="aw-filter">
          <span className="field__label">Versión origen</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {versionName(v)}
              </option>
            ))}
          </select>
        </label>
        <span className="ft-picker__arrow" aria-hidden="true">
          →
        </span>
        <label className="aw-filter">
          <span className="field__label">Versión destino</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {versionName(v)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button--primary" onClick={compare}>
          Comparar
        </button>
      </section>

      {versions.length < 2 && (
        <p className="aw-note aw-note--info" role="note">
          Este marco sólo tiene una versión comparable; se necesitan al menos dos versiones
          publicadas para comparar.
        </p>
      )}

      {invalidReason && (
        <p className="aw-note aw-note--danger" role="alert">
          No se puede comparar este par de versiones: {invalidReason}
        </p>
      )}

      {!transition && !invalidReason && versions.length >= 2 && (
        <p className="aw-note aw-note--info" role="note">
          Elige una versión origen y una destino y pulsa «Comparar».
        </p>
      )}

      {transition && <TransitionResult {...transition} />}
    </main>
  );
}

const CHANGE_ORDER: TransitionChangeType[] = [
  'added',
  'removed',
  'modified',
  'renumbered',
  'split',
  'merged',
  'unchanged',
];

function TransitionResult({
  framework,
  source,
  target,
  comparison,
  hasCuratedMappings,
}: TransitionProps) {
  const s = comparison.summary;
  const [changeFilter, setChangeFilter] = useState<'all' | TransitionChangeType>('all');
  const [impactFilter, setImpactFilter] = useState<'all' | TransitionImpact>('all');
  const [confidenceFilter, setConfidenceFilter] = useState<'all' | TransitionConfidence | 'none'>(
    'all',
  );
  const [coverageFilter, setCoverageFilter] = useState<'all' | 'mapped' | 'unmapped'>('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [query, setQuery] = useState('');

  const sectionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const row of comparison.rows) {
      for (const r of [...row.sources, ...row.targets]) if (r.sectionCode) set.add(r.sectionCode);
    }
    return [...set].sort();
  }, [comparison.rows]);

  const q = query.trim().toLowerCase();
  const rows = useMemo(() => {
    return comparison.rows
      .filter((r) => changeFilter === 'all' || r.changeType === changeFilter)
      .filter((r) => impactFilter === 'all' || r.impact === impactFilter)
      .filter((r) =>
        confidenceFilter === 'all'
          ? true
          : confidenceFilter === 'none'
            ? r.confidence === null
            : r.confidence === confidenceFilter,
      )
      .filter((r) => {
        if (coverageFilter === 'all') return true;
        const unmapped = r.changeType === 'added' || r.changeType === 'removed';
        return coverageFilter === 'unmapped' ? unmapped : !unmapped;
      })
      .filter(
        (r) =>
          sectionFilter === 'all' ||
          [...r.sources, ...r.targets].some((x) => x.sectionCode === sectionFilter),
      )
      .filter((r) => {
        if (!q) return true;
        const hay = [...r.sources, ...r.targets]
          .flatMap((x) => [x.code, x.title])
          .concat(r.description ?? '')
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .slice()
      .sort((a, b) => CHANGE_ORDER.indexOf(a.changeType) - CHANGE_ORDER.indexOf(b.changeType));
  }, [
    comparison.rows,
    changeFilter,
    impactFilter,
    confidenceFilter,
    coverageFilter,
    sectionFilter,
    q,
  ]);

  const codes = (reqs: FrameworkComparison['rows'][number]['sources']) =>
    reqs.length === 0 ? '—' : reqs.map((r) => r.code).join(', ');
  const titles = (reqs: FrameworkComparison['rows'][number]['sources']) =>
    reqs.length === 0 ? '' : reqs.map((r) => r.title).join(' · ');

  return (
    <>
      {/* §23 — Encabezado de la comparación */}
      <section className="ft-header" aria-label="Resumen de la transición">
        <dl className="aw-header__facts">
          <div>
            <dt>Marco</dt>
            <dd>
              {framework.name} · {framework.code}
            </dd>
          </div>
          <div>
            <dt>De</dt>
            <dd>
              {source.versionLabel ?? '—'}
              {source.status === 'archived' ? ' (archivada)' : ''}
            </dd>
          </div>
          <div>
            <dt>A</dt>
            <dd>{target.versionLabel ?? '—'}</dd>
          </div>
          <div>
            <dt>Requisitos origen</dt>
            <dd>{s.sourceTotal}</dd>
          </div>
          <div>
            <dt>Requisitos destino</dt>
            <dd>{s.targetTotal}</dd>
          </div>
          <div>
            <dt>Cobertura origen</dt>
            <dd>
              {s.mappedSource}/{s.sourceTotal} ({s.sourceCoveragePct}%)
            </dd>
          </div>
          <div>
            <dt>Cobertura destino</dt>
            <dd>
              {s.mappedTarget}/{s.targetTotal} ({s.targetCoveragePct}%)
            </dd>
          </div>
        </dl>
        {!hasCuratedMappings && (
          <p className="aw-note aw-note--info" role="note">
            Sin mapeo curado para este par: la comparación es inferencia estructural por código de
            requisito.
          </p>
        )}
        {comparison.issues.length > 0 && (
          <div className="ft-issues" role="note">
            <p className="ft-issues__title">Inconsistencias detectadas:</p>
            <ul>
              {comparison.issues.map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* §24 — Tarjetas resumen */}
      <div className="statcard-row">
        <StatCard label="Sin cambios" value={s.unchanged} />
        <StatCard
          label="Modificados"
          value={s.modified}
          tone={s.modified ? 'warning' : 'default'}
        />
        <StatCard label="Agregados" value={s.added} tone={s.added ? 'success' : 'default'} />
        <StatCard label="Eliminados" value={s.removed} tone={s.removed ? 'danger' : 'default'} />
        <StatCard label="Divididos / fusionados" value={s.split + s.merged} />
        <StatCard
          label="Sin mapear (origen)"
          value={s.unmappedSource}
          tone={s.unmappedSource ? 'warning' : 'default'}
        />
      </div>

      {/* §26 — Filtros */}
      <div className="aw-toolbar ft-filters">
        <label className="aw-filter">
          <span className="field__label">Tipo de cambio</span>
          <select value={changeFilter} onChange={(e) => setChangeFilter(e.target.value as never)}>
            <option value="all">Todos</option>
            {CHANGE_ORDER.map((c) => (
              <option key={c} value={c}>
                {CHANGE_TYPE_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="aw-filter">
          <span className="field__label">Impacto</span>
          <select value={impactFilter} onChange={(e) => setImpactFilter(e.target.value as never)}>
            <option value="all">Todos</option>
            {(['high', 'medium', 'low', 'none'] as TransitionImpact[]).map((i) => (
              <option key={i} value={i}>
                {IMPACT_LABEL[i]}
              </option>
            ))}
          </select>
        </label>
        <label className="aw-filter">
          <span className="field__label">Confianza</span>
          <select
            value={confidenceFilter}
            onChange={(e) => setConfidenceFilter(e.target.value as never)}
          >
            <option value="all">Todas</option>
            <option value="confirmed">{CONFIDENCE_LABEL.confirmed}</option>
            <option value="reviewed">{CONFIDENCE_LABEL.reviewed}</option>
            <option value="draft">{CONFIDENCE_LABEL.draft}</option>
            <option value="none">Sin dato</option>
          </select>
        </label>
        <label className="aw-filter">
          <span className="field__label">Cobertura</span>
          <select
            value={coverageFilter}
            onChange={(e) => setCoverageFilter(e.target.value as never)}
          >
            <option value="all">Todas</option>
            <option value="mapped">Con correspondencia</option>
            <option value="unmapped">Sin mapear</option>
          </select>
        </label>
        {sectionOptions.length > 0 && (
          <label className="aw-filter">
            <span className="field__label">Capítulo</span>
            <select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
              <option value="all">Todos</option>
              {sectionOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="aw-search">
          <span className="sr-only">Buscar por código o texto</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código o texto…"
          />
        </label>
      </div>

      {/* §25 — Tabla de mapeo */}
      <div className="table-wrap">
        <table className="data-table ft-table">
          <thead>
            <tr>
              <th scope="col">Origen</th>
              <th scope="col">Destino</th>
              <th scope="col">Cambio</th>
              <th scope="col">Descripción</th>
              <th scope="col">Impacto</th>
              <th scope="col">Confianza</th>
              <th scope="col">Acción recomendada</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="ft-empty">
                  Sin filas para los filtros aplicados.
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={idx} className={`ft-row ft-row--${r.changeType}`}>
                  <td>
                    <span className="ft-code">{codes(r.sources)}</span>
                    <span className="ft-title">{titles(r.sources)}</span>
                  </td>
                  <td>
                    <span className="ft-code">{codes(r.targets)}</span>
                    <span className="ft-title">{titles(r.targets)}</span>
                  </td>
                  <td>
                    <span className={`badge ft-change ft-change--${r.changeType}`}>
                      {CHANGE_TYPE_LABEL[r.changeType]}
                    </span>
                  </td>
                  <td>{r.description ?? '—'}</td>
                  <td>{r.impact ? IMPACT_LABEL[r.impact] : '—'}</td>
                  <td>{r.confidence ? CONFIDENCE_LABEL[r.confidence] : '—'}</td>
                  <td>{r.recommendedAction ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
