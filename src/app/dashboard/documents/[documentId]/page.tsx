import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireServerSession } from '@/server/session';
import {
  DocumentNotFoundError,
  getDocumentDetail,
  getEditorContent,
  getStructuredContent,
  listDocumentAreas,
} from '@/server/documents';
import { renderOfficePreview } from '@/server/office-preview';
import { getUserVersionContext } from '@/server/document-workflow';
import { DocumentToolbar } from './DocumentToolbar';
import { ProgramTabs } from './ProgramTabs';

const TYPE_LABEL: Record<string, string> = {
  policy: 'Política',
  manual: 'Manual',
  procedure: 'Procedimiento',
  instruction: 'Instructivo',
  program: 'Programa',
  plan: 'Plan',
  form: 'Formato',
  record: 'Registro',
  specification: 'Especificación',
  matrix: 'Matriz',
  external: 'Documento externo',
  annex: 'Apoyo visual / anexo',
  other: 'Otro',
};
const STATUS_LABEL: Record<string, string> = {
  draft: 'Borrador',
  in_review: 'En aprobación',
  effective: 'Vigente',
  obsolete: 'Obsoleto',
  archived: 'Archivado',
};

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Vista canónica del documento. Es la VISTA PREVIA/render del documento como
 * contenido principal, con la toolbar de acciones arriba. Para el SGC de ELIZAGRO
 * (DATA-001) muestra una ficha de metadatos + el ARCHIVO ORIGINAL lo más parecido
 * al original (PDF/imagen en línea; Word/Excel renderizados; otros, descarga).
 */
export default async function DocumentViewPage({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const session = await requireServerSession();
  const { documentId } = await params;

  let doc;
  try {
    doc = await getDocumentDetail(session.organizationId, documentId);
  } catch (error) {
    if (error instanceof DocumentNotFoundError) notFound();
    throw error;
  }

  const isExternal = doc.contentMode === 'external';
  const isStructured = doc.contentMode === 'structured';

  const [editor, areas] = await Promise.all([
    getEditorContent(session.organizationId, documentId),
    listDocumentAreas(session.organizationId),
  ]);
  const ctx = await getUserVersionContext(session.organizationId, session.userId, editor.versionId);
  const currentVersionStatus = doc.versions.find((v) => v.id === editor.versionId)?.status ?? null;
  const canSubmitReview = editor.editable && Boolean(ctx?.isAuthor || ctx?.isAdmin);

  // Render principal según el modo de la versión vigente.
  let renderedHtml: string | null = null;
  if (isStructured) {
    const data = await getStructuredContent(session.organizationId, documentId);
    renderedHtml = data.renderedHtml;
  } else if (!isExternal) {
    renderedHtml = editor.contentHtml ?? null;
  }

  // Archivo original de la versión vigente (y adjuntos).
  const mainFile = doc.currentFiles.find((f) => f.kind === 'main') ?? null;
  const attachments = doc.currentFiles.filter((f) => f.kind !== 'main');
  const preview = mainFile ? await renderOfficePreview(session.organizationId, mainFile.id) : null;
  const fileHref = (fileId: string, inline = false) =>
    `/dashboard/documents/${doc.id}/files/${fileId}${inline ? '?inline=1' : ''}`;

  const panelHref = `/dashboard/documents/${doc.id}/panel`;

  return (
    <main className="container">
      <p>
        <Link href="/dashboard/documents">← Volver al listado</Link>
      </p>

      <div className="page-head">
        <h1>
          <span className="muted">{doc.code}</span> {doc.title}
        </h1>
      </div>

      <DocumentToolbar
        documentId={doc.id}
        currentVersionId={isStructured ? editor.versionId : null}
        currentVersionStatus={currentVersionStatus}
        documentStatus={doc.status}
        editable={doc.editable}
        canEditContent={!isExternal}
        canSubmitReview={canSubmitReview}
        editorHref={
          isStructured
            ? `/dashboard/documents/${doc.id}/structured`
            : isExternal
              ? null
              : `/dashboard/documents/${doc.id}/editor`
        }
        metadataHref={`/dashboard/documents/${doc.id}/edit`}
        panelHref={panelHref}
        areas={areas}
      />

      {doc.documentType === 'program' && <ProgramTabs documentId={doc.id} active="document" />}

      {/* Ficha de metadatos: estructura del SGC junto al documento original. */}
      <section className="doc-ficha">
        <dl>
          <div>
            <dt>Tipo</dt>
            <dd>{TYPE_LABEL[doc.documentType] ?? doc.documentType}</dd>
          </div>
          <div>
            <dt>Área</dt>
            <dd>{doc.ownerArea ?? '—'}</dd>
          </div>
          <div>
            <dt>Estatus</dt>
            <dd>
              <span className={`badge badge--${doc.status}`}>
                {STATUS_LABEL[doc.status] ?? doc.status}
              </span>
            </dd>
          </div>
          <div>
            <dt>Revisión</dt>
            <dd>{doc.currentVersionLabel ?? '—'}</dd>
          </div>
          <div>
            <dt>Dueño (puesto)</dt>
            <dd>{doc.responsibleName ?? '—'}</dd>
          </div>
          <div>
            <dt>Próxima revisión</dt>
            <dd>{doc.nextReviewAt ?? '—'}</dd>
          </div>
        </dl>
        {doc.description && <p className="doc-ficha__desc">{doc.description}</p>}
      </section>

      {doc.documentType === 'form' && (
        <div className="doc-formbanner">
          <p>
            <strong>Formato digital.</strong> Diseña el formulario de captura de este formato; los
            registros usarán la versión publicada.
          </p>
          <Link className="button button--ghost" href={`/dashboard/documents/${doc.id}/form`}>
            Diseñar formulario
          </Link>
        </div>
      )}

      {/* Contenido estructurado/enriquecido si existe; si no, el archivo original. */}
      {renderedHtml ? (
        <div className="doc-view">
          <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
        </div>
      ) : preview && mainFile ? (
        <section className="doc-original">
          <div className="doc-original__bar">
            <span className="doc-original__name" title={preview.name}>
              📄 {preview.name} <span className="muted">· {formatBytes(preview.sizeBytes)}</span>
            </span>
            <span className="doc-original__actions">
              <a className="button button--ghost" href={fileHref(mainFile.id, true)} target="_blank" rel="noreferrer">
                Abrir en pestaña
              </a>
              <a className="button" href={fileHref(mainFile.id)}>
                Descargar original
              </a>
            </span>
          </div>

          {preview.mode === 'pdf' && (
            <iframe className="doc-original__frame" src={fileHref(mainFile.id, true)} title={preview.name} />
          )}
          {preview.mode === 'image' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="doc-original__img" src={fileHref(mainFile.id, true)} alt={preview.name} />
          )}
          {preview.mode === 'html' && (
            <div className={`doc-render doc-render--${preview.source}`}>
              <div dangerouslySetInnerHTML={{ __html: preview.html }} />
            </div>
          )}
          {preview.mode === 'download' && (
            <div className="doc-original__fallback">
              <p>{preview.reason}</p>
              <a className="button" href={fileHref(mainFile.id)}>
                Descargar {preview.ext.toUpperCase()}
              </a>
            </div>
          )}
        </section>
      ) : isExternal ? (
        <div className="external-doc-card">
          <p>
            <strong>Documento externo registrado.</strong> C3 Sentinel conserva la referencia y sus
            metadatos (emisor, ámbito, vigencia).
          </p>
        </div>
      ) : (
        <p className="empty-state">
          Este documento aún no tiene archivo ni contenido para mostrar.{' '}
          <Link href={panelHref}>Ir al panel del documento</Link>.
        </p>
      )}

      {attachments.length > 0 && (
        <section className="doc-attachments">
          <h2>Anexos y documentos relacionados ({attachments.length})</h2>
          <ul>
            {attachments.map((f) => (
              <li key={f.id}>
                <a href={fileHref(f.id)}>{f.originalName}</a>{' '}
                <span className="muted">· {formatBytes(f.sizeBytes)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
