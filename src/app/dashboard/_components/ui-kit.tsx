/**
 * PLATFORM-UX-REDESIGN fase 1 — primitivas del design system de C3 Sentinel. Presentacionales y
 * server-safe (sin estado de cliente): tarjetas interactivas, KPI card, badges de estado, tendencia,
 * enlaces a entidades (folios), estados vacíos, lista de alertas, skeletons y mini-gráficas SVG.
 * Todas las tarjetas clickeables usan <Link> (semántico, foco y teclado por defecto del navegador).
 */
import Link from 'next/link';
import type { ReactNode } from 'react';

export type UiTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

// --- StatusBadge -------------------------------------------------------------
const TONE_WORD: Record<UiTone, string> = {
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
  neutral: 'neutral',
};

/** Badge semántico desacoplado de los enums de un módulo (success/warning/danger/info/neutral). */
export function StatusBadge({ tone, children }: { tone: UiTone; children: ReactNode }) {
  return <span className={`ui-badge ui-badge--${TONE_WORD[tone]}`}>{children}</span>;
}

// --- MetricTrend -------------------------------------------------------------
/** Tendencia con flecha + etiqueta, coloreada por favorabilidad (no sólo por color). */
export function MetricTrend({
  arrow,
  label,
  favor = 'neutral',
}: {
  arrow: string;
  label: string;
  favor?: 'favorable' | 'adverse' | 'neutral';
}) {
  return (
    <span className={`ui-trend ui-trend--${favor}`}>
      <span aria-hidden="true">{arrow}</span> {label}
    </span>
  );
}

// --- InteractiveCard ---------------------------------------------------------
/**
 * Tarjeta clickeable: si hay `href` renderiza un <Link> (navegación semántica, foco/teclado del
 * navegador); si no, un contenedor estático. Nunca un div onClick sin accesibilidad.
 */
export function InteractiveCard({
  href,
  tone,
  className,
  children,
  ariaLabel,
}: {
  href?: string;
  tone?: UiTone;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const cls = `ui-card${tone ? ` ui-card--${tone}` : ''}${href ? ' ui-card--interactive' : ''}${className ? ` ${className}` : ''}`;
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return <div className={cls}>{children}</div>;
}

// --- RelatedEntityLink -------------------------------------------------------
/** Enlace a una entidad real (folio/código). Muestra el código y, opcional, una etiqueta. */
export function RelatedEntityLink({
  href,
  code,
  label,
}: {
  href: string;
  code: string;
  label?: string;
}) {
  return (
    <Link href={href} className="ui-entity-link">
      <span className="ui-entity-link__code mono">{code}</span>
      {label ? <span className="ui-entity-link__label">{label}</span> : null}
    </Link>
  );
}

// --- MetricCard --------------------------------------------------------------
/**
 * Tarjeta de métrica clickeable (primera capa de las landings de módulo). Compone InteractiveCard
 * (no duplica): valor grande + etiqueta + contexto opcional; navega a la lista/filtro real. Si no
 * hay href es estática (p. ej. una métrica «No configurado»).
 */
export function MetricCard({
  href,
  label,
  value,
  context,
  tone,
}: {
  href?: string;
  label: string;
  value: ReactNode;
  context?: ReactNode;
  tone?: UiTone;
}) {
  return (
    <InteractiveCard
      href={href}
      tone={tone}
      className="ui-metric"
      ariaLabel={href ? `${label}: ${typeof value === 'string' ? value : ''}` : undefined}
    >
      <span className="ui-metric__value">{value}</span>
      <span className="ui-metric__label">{label}</span>
      {context ? <span className="ui-metric__context">{context}</span> : null}
    </InteractiveCard>
  );
}

// --- DistributionBar ---------------------------------------------------------
export interface DistributionSegment {
  key: string;
  label: string;
  value: number;
  tone: UiTone;
}
/**
 * Barra de distribución segmentada (status/origen) con datos REALES; leyenda accesible con conteos.
 * No es una gráfica temporal: evita inventar series donde no existen.
 */
export function DistributionBar({ segments }: { segments: DistributionSegment[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  if (total === 0) return <EmptyState title="Sin datos para distribuir todavía." />;
  return (
    <div className="ui-dist">
      <div className="ui-dist__bar" role="img" aria-label="Distribución">
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <span
              key={s.key}
              className={`ui-dist__seg ui-dist__seg--${s.tone}`}
              style={{ width: `${(s.value / total) * 100}%` }}
              title={`${s.label}: ${s.value}`}
            />
          ))}
      </div>
      <ul className="ui-dist__legend">
        {segments.map((s) => (
          <li key={s.key}>
            <span className={`ui-dist__dot ui-dist__dot--${s.tone}`} aria-hidden="true" />
            {s.label}
            <span className="ui-dist__count">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- ProgressMeter -----------------------------------------------------------
/**
 * Medidor de avance/readiness en porcentaje (0-100) con etiqueta y detalle opcional. El color
 * refuerza el nivel pero el valor numérico SIEMPRE se muestra (no sólo color). Determinista.
 */
export function ProgressMeter({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: number;
  detail?: ReactNode;
  tone?: UiTone;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const resolved: UiTone = tone ?? (pct >= 80 ? 'success' : pct >= 50 ? 'warning' : 'danger');
  return (
    <div className="ui-meter">
      <div className="ui-meter__head">
        <span className="ui-meter__label">{label}</span>
        <span className="ui-meter__pct">{pct}%</span>
      </div>
      <div
        className="ui-meter__track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <span
          className={`ui-meter__fill ui-meter__fill--${resolved}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {detail ? <span className="ui-meter__detail">{detail}</span> : null}
    </div>
  );
}

// --- RankedBars --------------------------------------------------------------
export interface RankedBarItem {
  key: string;
  label: string;
  value: number;
  href?: string;
  tone?: UiTone;
}
/**
 * Lista ordenada con barra proporcional al máximo (p. ej. «responsables con mayor carga»). Datos
 * reales; muestra el valor numérico. Cada fila puede ser clickeable hacia una vista filtrada.
 */
export function RankedBars({ items, emptyLabel }: { items: RankedBarItem[]; emptyLabel: string }) {
  if (!items.length) return <EmptyState title={emptyLabel} />;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="ui-ranked">
      {items.map((i) => {
        const body = (
          <>
            <span className="ui-ranked__label">{i.label}</span>
            <span className="ui-ranked__track">
              <span
                className={`ui-ranked__fill ui-ranked__fill--${i.tone ?? 'info'}`}
                style={{ width: `${(i.value / max) * 100}%` }}
              />
            </span>
            <span className="ui-ranked__value">{i.value}</span>
          </>
        );
        return (
          <li key={i.key} className="ui-ranked__item">
            {i.href ? (
              <Link href={i.href} className="ui-ranked__row">
                {body}
              </Link>
            ) : (
              <span className="ui-ranked__row">{body}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// --- EmptyState --------------------------------------------------------------
/** Estado vacío explicativo (nunca «—»). */
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="ui-empty" role="status">
      <p className="ui-empty__title">{title}</p>
      {hint ? <p className="ui-empty__hint">{hint}</p> : null}
    </div>
  );
}

// --- Skeleton ----------------------------------------------------------------
/** Placeholder de carga coherente (evita saltos de layout). */
export function Skeleton({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={`ui-skeleton${className ? ` ${className}` : ''}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <span key={i} className="ui-skeleton__line" />
      ))}
    </div>
  );
}

/** Bloque de carga rectangular (alto/ancho configurables) para aproximar valores, gráficas o KPIs. */
export function SkeletonBlock({
  height = '1rem',
  width,
  radius,
  className,
}: {
  height?: string | number;
  width?: string | number;
  radius?: string | number;
  className?: string;
}) {
  return (
    <span
      className={`ui-skeleton__block${className ? ` ${className}` : ''}`}
      style={{ height, width, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

/** Tarjeta de carga: aproxima una tarjeta real (encabezado + líneas) para minimizar layout shift. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="ui-card ui-skeleton-card" aria-hidden="true">
      <SkeletonBlock height="1.3rem" width="55%" />
      <Skeleton lines={lines} />
    </div>
  );
}

/**
 * Skeleton de SEGUNDA capa (listados `/list`): back link + encabezado + barra de filtros + filas de
 * tabla. Compartido por todas las vistas de listado para coherencia con el skeleton de su landing
 * (PLATFORM-UX-REDESIGN Fase 5 hardening). Determinista y sin estado.
 */
export function ListPageSkeleton({
  label = 'Cargando listado',
  filters = 4,
  rows = 8,
}: {
  label?: string;
  filters?: number;
  rows?: number;
}) {
  return (
    <main className="container" aria-busy="true" aria-label={label}>
      <SkeletonBlock height="0.9rem" width="200px" />
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.6rem" width="min(260px, 55%)" />
        <SkeletonBlock height="1rem" width="min(360px, 72%)" />
      </div>
      <div className="ui-skeleton-filters">
        {Array.from({ length: filters }).map((_, i) => (
          <SkeletonBlock key={i} height="2.2rem" width="150px" radius="8px" />
        ))}
      </div>
      <div className="ui-skeleton-table">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonBlock key={i} height="2.4rem" width="100%" radius="6px" />
        ))}
      </div>
    </main>
  );
}

// --- AlertList ---------------------------------------------------------------
export interface AlertItem {
  id: string;
  tone: UiTone;
  title: string;
  detail?: string | null;
  href?: string;
  meta?: string | null;
}
/** Panel «Requiere atención»: lista de alertas ordenadas por severidad, cada una clickeable. */
export function AlertList({ items, emptyLabel }: { items: AlertItem[]; emptyLabel: string }) {
  if (!items.length) return <EmptyState title={emptyLabel} />;
  return (
    <ul className="ui-alertlist">
      {items.map((a) => {
        const body = (
          <>
            <span className={`ui-alertlist__dot ui-alertlist__dot--${a.tone}`} aria-hidden="true" />
            <span className="ui-alertlist__body">
              <span className="ui-alertlist__title">{a.title}</span>
              {a.detail ? <span className="ui-alertlist__detail">{a.detail}</span> : null}
            </span>
            {a.meta ? <span className="ui-alertlist__meta">{a.meta}</span> : null}
          </>
        );
        return (
          <li key={a.id} className="ui-alertlist__item">
            {a.href ? (
              <Link href={a.href} className="ui-alertlist__link">
                {body}
              </Link>
            ) : (
              <span className="ui-alertlist__link ui-alertlist__link--static">{body}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// --- Sparkline (SVG) ---------------------------------------------------------
/** Mini-línea de tendencia (serie) con línea de meta opcional. Decorativa (aria-hidden). */
export function Sparkline({
  values,
  target,
  width = 120,
  height = 36,
}: {
  values: number[];
  target?: number | null;
  width?: number;
  height?: number;
}) {
  if (values.length < 2) return null;
  const min = Math.min(...values, ...(target != null ? [target] : []));
  const max = Math.max(...values, ...(target != null ? [target] : []));
  const span = max - min || 1;
  const pad = 3;
  const x = (i: number) => pad + (i * (width - 2 * pad)) / (values.length - 1);
  const y = (v: number) => height - pad - ((v - min) / span) * (height - 2 * pad);
  const path = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(' ');
  return (
    <svg
      className="ui-sparkline"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      {target != null ? (
        <line
          className="ui-sparkline__target"
          x1={pad}
          x2={width - pad}
          y1={y(target)}
          y2={y(target)}
        />
      ) : null}
      <path className="ui-sparkline__line" d={path} fill="none" />
    </svg>
  );
}

// --- IndicatorChart (SVG line + target line) ---------------------------------
export interface ChartPoint {
  label: string;
  value: number | null;
}
/**
 * Gráfica temporal de un indicador: línea de resultado + línea de meta, con eje y periodos. La
 * gráfica es decorativa (aria-hidden); el detalle siempre va acompañado de la tabla de la serie
 * (accesibilidad §P/§D14: no depender sólo del color/gráfica).
 */
export function IndicatorChart({
  points,
  target,
  unit,
  width = 640,
  height = 220,
}: {
  points: ChartPoint[];
  target?: number | null;
  unit?: string | null;
  width?: number;
  height?: number;
}) {
  const real = points.filter((p): p is { label: string; value: number } => p.value !== null);
  if (real.length < 2) {
    return (
      <EmptyState
        title="Sin datos suficientes para graficar."
        hint="Se requieren al menos dos periodos con dato."
      />
    );
  }
  const values = real.map((p) => p.value);
  const lo = Math.min(...values, ...(target != null ? [target] : []));
  const hi = Math.max(...values, ...(target != null ? [target] : []));
  const span = hi - lo || 1;
  const padX = 40;
  const padY = 16;
  const x = (i: number) => padX + (i * (width - padX - 12)) / (real.length - 1);
  const y = (v: number) => height - padY - 18 - ((v - lo) / span) * (height - 2 * padY - 18);
  const line = real
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`)
    .join(' ');
  const ticks = [hi, (hi + lo) / 2, lo];
  return (
    <figure className="ui-chart" aria-hidden="true">
      <svg viewBox={`0 0 ${width} ${height}`} className="ui-chart__svg" focusable="false">
        {ticks.map((t, i) => (
          <g key={i}>
            <line className="ui-chart__grid" x1={padX} x2={width - 12} y1={y(t)} y2={y(t)} />
            <text className="ui-chart__ytick" x={padX - 6} y={y(t) + 3}>
              {Math.round(t * 10) / 10}
            </text>
          </g>
        ))}
        {target != null ? (
          <>
            <line
              className="ui-chart__target"
              x1={padX}
              x2={width - 12}
              y1={y(target)}
              y2={y(target)}
            />
            <text className="ui-chart__targetlabel" x={width - 14} y={y(target) - 4}>
              Meta {target}
              {unit ? ` ${unit}` : ''}
            </text>
          </>
        ) : null}
        <path className="ui-chart__line" d={line} fill="none" />
        {real.map((p, i) => (
          <circle key={i} className="ui-chart__dot" cx={x(i)} cy={y(p.value)} r={3} />
        ))}
        {real.map((p, i) => (
          <text
            key={`l${i}`}
            className="ui-chart__xtick"
            x={x(i)}
            y={height - 4}
            textAnchor="middle"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </figure>
  );
}

// --- KpiCard -----------------------------------------------------------------
export interface KpiCardProps {
  href: string;
  code: string;
  name: string;
  valueText: string;
  tone: UiTone;
  statusLabel: string;
  directionLabel?: string | null;
  targetCondition?: string | null;
  averageText?: string | null;
  trend?: { arrow: string; label: string; favor: 'favorable' | 'adverse' | 'neutral' } | null;
  sparkValues?: number[];
  sparkTarget?: number | null;
}
/** Tarjeta de indicador: valor grande, meta, dirección, promedio, tendencia y sparkline. Toda clickeable. */
export function KpiCard(p: KpiCardProps) {
  return (
    <InteractiveCard
      href={p.href}
      tone={p.tone}
      className="ui-kpi"
      ariaLabel={`${p.name} — ${p.statusLabel}`}
    >
      <div className="ui-kpi__head">
        <span className="ui-kpi__name">{p.name}</span>
        <StatusBadge tone={p.tone}>{p.statusLabel}</StatusBadge>
      </div>
      <p className="ui-kpi__direction">
        <span className="mono">{p.code}</span>
        {p.directionLabel ? ` · ${p.directionLabel}` : ''}
      </p>
      <p className="ui-kpi__value">{p.valueText}</p>
      <div className="ui-kpi__meta">
        {p.targetCondition ? (
          <span>Meta {p.targetCondition}</span>
        ) : (
          <span>Meta no configurada</span>
        )}
        {p.averageText ? <span>{p.averageText}</span> : null}
      </div>
      {p.sparkValues && p.sparkValues.length >= 2 ? (
        <Sparkline values={p.sparkValues} target={p.sparkTarget} />
      ) : null}
      <div className="ui-kpi__foot">
        {p.trend ? (
          <MetricTrend arrow={p.trend.arrow} label={p.trend.label} favor={p.trend.favor} />
        ) : (
          <span />
        )}
        <span className="ui-kpi__cta" aria-hidden="true">
          Ver detalle ›
        </span>
      </div>
    </InteractiveCard>
  );
}
