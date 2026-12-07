import { ListPageSkeleton } from '../../_components/ui-kit';

export default function ProjectsListLoading() {
  return <ListPageSkeleton label="Cargando listado de proyectos" filters={4} />;
}
