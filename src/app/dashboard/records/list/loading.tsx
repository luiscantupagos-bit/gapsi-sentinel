import { ListPageSkeleton } from '../../_components/ui-kit';

export default function RecordsListLoading() {
  return <ListPageSkeleton label="Cargando listado de registros" filters={3} />;
}
