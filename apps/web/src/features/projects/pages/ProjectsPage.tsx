import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '../components/ProjectCard';
import { useProjects } from '../projects.api';

export function ProjectsPage() {
  const projects = useProjects();

  return (
    <div className="pb-section">
      <PageHeader title="Projects" description="Mobile, web, automation and networking work, including prototypes and projects still in progress." />
      <section aria-label="Project catalogue" className="container-page pt-12">
        {projects.isPending && <LoadingState label="Loading projects…" />}
        {projects.isError && !projects.data && (
          <ErrorState title="Projects could not be loaded" error={projects.error} onRetry={() => void projects.refetch()} />
        )}
        {projects.data?.length === 0 && <EmptyState title="No projects published yet" />}
        {projects.data && projects.data.length > 0 && (
          <>
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {projects.data.map((project) => (
                <li key={project.id} className="flex">
                  <ProjectCard project={project} headingLevel="h2" />
                </li>
              ))}
            </ul>
            <div className="mt-12 flex flex-col items-center gap-4">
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
      </section>
    </div>
  );
}
