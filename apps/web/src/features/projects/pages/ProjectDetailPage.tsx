import { useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { ApiError } from '@/lib/api/api-error';
import { ProjectDetailView } from '../components/ProjectDetailView';
import { useProject } from '../projects.api';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const project = useProject(slug);

  if (project.isError && project.error instanceof ApiError && project.error.status === 404) {
    return (
      <NotFoundPage
        title="Project not found"
        description="This project does not exist or is no longer published."
        backTo="/projects"
        backLabel="Browse all projects"
      />
    );
  }

  if (project.data) return <ProjectDetailView project={project.data} />;

  return (
    <div className="container-page py-section">
      {project.isPending && <LoadingState label="Loading project…" />}
      {project.isError && <ErrorState title="The project could not be loaded" error={project.error} onRetry={() => void project.refetch()} />}
    </div>
  );
}
