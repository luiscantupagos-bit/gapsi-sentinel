/**
 * Descarga protegida de archivos documentales (TASK-004).
 *
 * Ruta bajo `/dashboard` (protegida por el middleware). El archivo se resuelve
 * con scoping por organización: un archivo de otra organización devuelve 404.
 * No expone URLs públicas ni sirve por nombre original.
 */
import type { NextRequest } from 'next/server';
import { requireServerSession } from '@/server/session';
import { DocumentNotFoundError, getFileForDownload } from '@/server/documents';
import { readDocumentFile } from '@/server/document-storage';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ documentId: string; fileId: string }> },
) {
  const session = await requireServerSession();
  const { fileId } = await params;

  let file;
  try {
    file = await getFileForDownload(session.organizationId, fileId);
  } catch (error) {
    if (error instanceof DocumentNotFoundError) {
      return new Response('Archivo no encontrado.', { status: 404 });
    }
    throw error;
  }

  const data = await readDocumentFile(session.organizationId, file.storageKey);
  const safeName = file.originalName.replace(/["\\\r\n]/g, '_');
  // `?inline=1` permite la vista previa nativa (PDF/imagen) sin forzar descarga.
  const inline = req.nextUrl.searchParams.get('inline') === '1';
  const disposition = `${inline ? 'inline' : 'attachment'}; filename="${safeName}"`;
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Disposition': disposition,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
