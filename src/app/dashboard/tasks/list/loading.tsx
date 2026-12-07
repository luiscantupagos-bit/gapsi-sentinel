import { ListPageSkeleton } from '../../_components/ui-kit';

export default function TasksListLoading() {
  return <ListPageSkeleton label="Cargando listado de tareas" filters={3} />;
}
