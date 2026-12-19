import { Link } from 'react-router';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { useFeaturedProjects } from '@/features/projects/projects.api';

export function FeaturedProjectsSection() {
  const projects = useFeaturedProjects();

  return (
    <section aria-labelledby="featured-heading" className="container-page pt-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="featured-heading" className="text-3xl font-semibold">
          Featured projects
        </h2>
        <Link to="/projects" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          All projects
        </Link>
      </div>
      <div className="mt-10">
        {projects.isPending && <LoadingState label="Loading projects…" />}
        {projects.isError && (
          <ErrorState title="Featured projects could not be loaded" error={projects.error} onRetry={() => void projects.refetch()} />
        )}
        {projects.data?.length === 0 && (
          <EmptyState
            title="No featured projects yet"
            description="The full catalogue has every published project."
            action={
              <Button asChild variant="outline">
                <Link to="/projects">Browse projects</Link>
              </Button>
            }
          />
        )}
        {projects.data && projects.data.length > 0 && (
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.data.map((project) => (
              <li key={project.id} className="flex">
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
