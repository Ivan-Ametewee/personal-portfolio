import { Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { ProjectStatusBadge } from '@/features/projects/components/ProjectStatusBadge';
import { useAdminProjects } from '../admin-projects.api';

const updated = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

export function AdminProjectsPage() {
  const projects = useAdminProjects();
  const notice = (useLocation().state as { notice?: string } | null)?.notice;

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Projects</h1>
        <Button asChild>
          <Link to="/admin/projects/new">
            <Plus aria-hidden="true" />
            New project
          </Link>
        </Button>
      </div>

      {notice && (
        <p role="status" className="mt-6 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
          {notice}
        </p>
      )}

      <div className="mt-8">
        {projects.isPending && <LoadingState label="Loading projects…" />}
        {projects.isError && !projects.data && (
          <ErrorState title="Projects could not be loaded" error={projects.error} onRetry={() => void projects.refetch()} />
        )}
        {projects.data?.length === 0 && (
          <EmptyState
            title="No projects yet"
            description="Create a project to start building the catalogue."
            action={
              <Button asChild>
                <Link to="/admin/projects/new">New project</Link>
              </Button>
            }
          />
        )}
        {projects.data && projects.data.length > 0 && (
          <>
            <div className="relative overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <caption className="sr-only">All projects, published and drafts</caption>
                <thead className="border-b bg-secondary/60 text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Project
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Visibility
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Updated
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {projects.data.map((project) => (
                    <tr key={project.id}>
                      <th scope="row" className="px-4 py-3 font-normal">
                        <span className="block font-medium">{project.title}</span>
                        <span className="block text-muted-foreground">
                          {project.category?.name ?? 'No category'}
                          {project.featured && ', featured'}
                        </span>
                      </th>
                      <td className="px-4 py-3">
                        <ProjectStatusBadge status={project.status} />
                      </td>
                      <td className="px-4 py-3">{project.published ? 'Published' : 'Draft'}</td>
                      <td className="px-4 py-3 text-muted-foreground tabular-nums">
                        <time dateTime={project.updatedAt}>{updated.format(new Date(project.updatedAt))}</time>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link to={`/admin/projects/${project.id}/edit`} className="font-medium text-primary underline-offset-4 hover:underline">
                          Edit<span className="sr-only"> {project.title}</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-col items-center gap-3">
              {projects.isFetchNextPageError && (
                <p role="alert" className="text-sm text-destructive">
                  More projects could not be loaded. Try again.
                </p>
              )}
              {projects.hasNextPage && (
                <Button variant="outline" onClick={() => void projects.fetchNextPage()} disabled={projects.isFetchingNextPage}>
                  {projects.isFetchingNextPage ? 'Loading…' : 'Load more projects'}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
