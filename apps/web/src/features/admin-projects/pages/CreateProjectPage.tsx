import { Link, useNavigate } from 'react-router';
import { useCreateProject } from '../admin-projects.api';
import { ProjectForm } from '../components/ProjectForm';
import { EMPTY_PROJECT_FORM } from '../project-form.schema';

export type ProjectsPageNotice = { notice: string };

export function CreateProjectPage() {
  const createProject = useCreateProject();
  const navigate = useNavigate();

  return (
    <div>
      <Link to="/admin/projects" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        All projects
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">Create project</h1>
      <div className="mt-8">
        <ProjectForm
          mode="create"
          defaultValues={EMPTY_PROJECT_FORM}
          submitLabel="Create project"
          onSubmit={async (values) => {
            const project = await createProject.mutateAsync(values);
            const state: ProjectsPageNotice = { notice: `Created “${project.title}”${project.published ? ' and published it' : ' as a draft'}.` };
            navigate('/admin/projects', { state });
          }}
        />
      </div>
    </div>
  );
}
