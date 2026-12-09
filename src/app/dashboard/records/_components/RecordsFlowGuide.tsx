import Link from 'next/link';
import type { RecordsReadiness } from '@/server/records';

/**
 * Guía visible y accionable de la cadena Formato → Formulario → Registro (DATA-001).
 *
 * Hace comprensible el flujo de registros: muestra los tres pasos con conteos reales y, cuando
 * todavía no hay ningún formato capturable (formatsReady === 0), ofrece una entrada directa para
 * PREPARAR un formato (diseñar/publicar su formulario) en lugar de dejar un callejón sin salida.
 */
export function RecordsFlowGuide({ readiness }: { readiness: RecordsReadiness }) {
  const { formatsTotal, formatsReady, recordsTotal, candidates } = readiness;
  const canCapture = formatsReady > 0;

  const steps: {
    n: number;
    title: string;
    value: number;
    hint: string;
    href?: string;
    tone?: 'ok' | 'pending';
  }[] = [
    {
      n: 1,
      title: 'Formato',
      value: formatsTotal,
      hint: 'Documentos tipo «Formato» del SGC',
      href: '/dashboard/documents/master',
    },
    {
      n: 2,
      title: 'Formulario publicado',
      value: formatsReady,
      hint: 'Formatos con formulario listo para capturar',
      tone: formatsReady > 0 ? 'ok' : 'pending',
    },
    {
      n: 3,
      title: 'Registros capturados',
      value: recordsTotal,
      hint: 'Llenados de un formato (versión exacta)',
      href: recordsTotal > 0 ? '/dashboard/records/list' : undefined,
    },
  ];

  return (
    <section className="rec-flow">
      <div className="rec-flow__head">
        <h2 className="rec-flow__title">Cómo se captura un registro</h2>
        <p className="rec-flow__lead">
          Un <strong>registro</strong> es el llenado de un <strong>Formato</strong> usando una
          versión exacta de su formulario. El formato se diseña una vez como formulario y se publica;
          a partir de ahí se capturan tantos registros como haga falta.
        </p>
      </div>

      <ol className="rec-flow__steps">
        {steps.map((s, i) => (
          <li key={s.n} className="rec-flow__step">
            <div className="rec-flow__num">{s.n}</div>
            <div className="rec-flow__body">
              <span className="rec-flow__value">
                {s.value}
                {s.tone === 'pending' ? (
                  <span className="rec-flow__tag rec-flow__tag--pending">por preparar</span>
                ) : null}
                {s.tone === 'ok' ? (
                  <span className="rec-flow__tag rec-flow__tag--ok">listos</span>
                ) : null}
              </span>
              <span className="rec-flow__steptitle">
                {s.href ? <Link href={s.href}>{s.title}</Link> : s.title}
              </span>
              <span className="rec-flow__hint">{s.hint}</span>
            </div>
            {i < steps.length - 1 && <span className="rec-flow__arrow" aria-hidden="true">→</span>}
          </li>
        ))}
      </ol>

      {!canCapture && candidates.length > 0 && (
        <div className="rec-flow__prep">
          <p>
            <strong>Aún no hay formatos capturables.</strong> Los formatos ya existen como documentos;
            para capturarlos como registro, diseña y publica su formulario. Empieza por uno:
          </p>
          <ul className="rec-flow__candidates">
            {candidates.slice(0, 6).map((c) => (
              <li key={c.documentId}>
                <Link href={`/dashboard/documents/${c.documentId}/form`}>
                  <span className="mono">{c.code}</span> · {c.title}
                </Link>
                {c.hasDraftForm ? (
                  <span className="rec-flow__tag rec-flow__tag--ok">formulario diseñado</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
