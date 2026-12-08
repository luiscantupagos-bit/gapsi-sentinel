import { notFound } from 'next/navigation';
import { requireServerSession } from '@/server/session';
import {
  FrameworkTransitionNotFoundError,
  InvalidVersionPairError,
  getFrameworkTransition,
  listFrameworkVersions,
} from '@/server/framework-transition';
import { FrameworkTransitionView } from './_components/FrameworkTransitionView';

/**
 * AUDIT-008 — Ruta UNIVERSAL de comparación de versiones de un marco.
 * `/dashboard/frameworks/[frameworkId]/transition?from=<versionId>&to=<versionId>`.
 * Sin par: muestra el selector. SÓLO lectura (no muta histórico). Marco/versión
 * ajena → 404.
 */
export default async function FrameworkTransitionPage({
  params,
  searchParams,
}: {
  params: Promise<{ frameworkId: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const session = await requireServerSession();
  const { frameworkId } = await params;
  const { from, to } = await searchParams;

  let versionsData;
  try {
    versionsData = await listFrameworkVersions(session.organizationId, frameworkId);
  } catch (error) {
    if (error instanceof FrameworkTransitionNotFoundError) notFound();
    throw error;
  }

  let transition = null;
  let invalidReason: string | null = null;
  if (from && to) {
    try {
      transition = await getFrameworkTransition(session.organizationId, frameworkId, from, to);
    } catch (error) {
      if (error instanceof FrameworkTransitionNotFoundError) notFound();
      if (error instanceof InvalidVersionPairError) invalidReason = error.reason;
      else throw error;
    }
  }

  return (
    <FrameworkTransitionView
      framework={versionsData.framework}
      versions={versionsData.versions}
      transition={transition}
      invalidReason={invalidReason}
      selectedFrom={from ?? null}
      selectedTo={to ?? null}
    />
  );
}
