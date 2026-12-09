import { requireServerSession } from '@/server/session';
import { getRecords, getRecordsReadiness, listAvailableForms } from '@/server/records';
import {
  RECORD_STATUSES,
  RECORD_SOURCE_GROUPS,
  type RecordStatus,
} from '@/features/records/record-state';
import { RecordsIndex } from '../_components/RecordsIndex';
import { RecordsFlowGuide } from '../_components/RecordsFlowGuide';

type Filter = 'all' | 'mine' | RecordStatus;

/** Normaliza el parámetro `?filter=` a un filtro válido del índice (o «all»). */
function parseFilter(raw: string | undefined): Filter {
  if (raw === 'all' || raw === 'mine') return raw;
  if (raw && (RECORD_STATUSES as readonly string[]).includes(raw)) return raw as RecordStatus;
  return 'all';
}

/**
 * PLATFORM-UX-REDESIGN fase 2 — SEGUNDA CAPA de Registros: el listado tabular completo con
 * filtros por estado/origen y alta de registros. La landing (/dashboard/records) enlaza aquí
 * con `?filter=` y `?source=` para abrir vistas filtradas desde sus tarjetas.
 */
export default async function RecordsListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const session = await requireServerSession();
  const sp = await searchParams;
  const source = sp.source && RECORD_SOURCE_GROUPS[sp.source] ? sp.source : null;

  const [records, forms, readiness] = await Promise.all([
    getRecords(session.organizationId, session.userId),
    listAvailableForms(session.organizationId),
    getRecordsReadiness(session.organizationId),
  ]);

  return (
    <RecordsIndex
      records={records}
      forms={forms}
      initialFilter={parseFilter(sp.filter)}
      initialSource={source}
      guide={<RecordsFlowGuide readiness={readiness} />}
    />
  );
}
