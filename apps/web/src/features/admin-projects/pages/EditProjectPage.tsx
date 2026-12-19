import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ProjectStatusBadge } from '@/features/projects/components/ProjectStatusBadge';
import { ApiError } from '@/lib/api/api-error';
import { useAdminProject, useUpdateProject } from '../admin-projects.api';
import type { AdminProject } from '../admin-projects.types';
import { ProjectForm } from '../components/ProjectForm';
import { PublicationControls } from '../components/PublicationControls';
import { toProjectFormValues } from '../project-form.schema';
import type { ProjectsPageNotice } from './CreateProjectPage';

function EditForm({ project }: { project: AdminProject }) {
  const update = useUpdateProject(project.id);
  const navigate = useNavigate();
  const initial = useMemo(() => toProjectFormValues(project), [project]);

  return (
    <ProjectForm
      mode="edit"
      defaultValues={initial}
      submitLabel="Save changes"
      onSubmit={async (values) => {
        const saved = await update.mutateAsync({ values, initial });
        const state: ProjectsPageNotice = { notice: saved ? `Saved changes to “${saved.title}”.` : 'No changes to save.' };
        navigate('/admin/projects', { state });
      }}
    />
  );
}

export function EditProjectPage() {
  const { id = '' } = useParams();
  const project = useAdminProject(id);
  const notFound = project.error instanceof ApiError && project.error.status === 404;

  return (
    <div>
      <Link to="/admin/projects" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        All projects
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">Edit project</h1>
      {project.data && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{project.data.title}</span>
          <ProjectStatusBadge status={project.data.status} />
          <span>{project.data.published ? 'Published' : 'Draft'}</span>
        </div>
      )}
      {project.data && (
        <div className="mt-6 max-w-3xl">
          <PublicationControls project={project.data} />
        </div>
      )}
      <div className="mt-8">
        {project.isPending && <LoadingState label="Loading project…" />}
        {notFound && <ErrorState title="This project does not exist" error={project.error} />}
        {project.isError && !notFound && (
          <ErrorState title="The project could not be loaded" error={project.error} onRetry={() => void project.refetch()} />
        )}
        {/* Restart the form when another project is opened or archiving changes its status, so a later
            save cannot send the stale status back. */}
        {project.data && <EditForm key={`${project.data.id}:${project.data.status}`} project={project.data} />}
      </div>
    </div>
  );
}
