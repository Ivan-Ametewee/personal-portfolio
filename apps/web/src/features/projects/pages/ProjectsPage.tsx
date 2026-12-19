import { useSearchParams } from 'react-router';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { CategoryFilter } from '../components/CategoryFilter';
import { ProjectCard } from '../components/ProjectCard';
import { useProjectCategories, useProjects } from '../projects.api';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || undefined;
  const filtered = Boolean(category);
  const projects = useProjects({ category });
  const categories = useProjectCategories();

  // Each filter change is a history entry, so Back undoes it; typing a search replaces instead.
  const updateFilter = (key: string, value: string | undefined, replace = false) =>
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace },
    );
  const clearFilters = () => setSearchParams({});

  return (
    <div className="pb-section">
      <PageHeader title="Projects" description="Mobile, web, automation and networking work, including prototypes and projects still in progress." />
      {categories.data && categories.data.length > 0 && (
        <div className="container-page pt-10">
          <CategoryFilter categories={categories.data} selected={category} onSelect={(slug) => updateFilter('category', slug)} />
        </div>
      )}
      <section aria-label="Project catalogue" className="container-page pt-10">
        {projects.isPending && <LoadingState label="Loading projects…" />}
        {projects.isError && !projects.data && (
          <ErrorState title="Projects could not be loaded" error={projects.error} onRetry={() => void projects.refetch()} />
        )}
        {projects.data?.length === 0 &&
          (filtered ? (
            <EmptyState
              title="No projects match this filter"
              description="Try another category, or show every project."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Show all projects
                </Button>
              }
            />
          ) : (
            <EmptyState title="No projects published yet" />
          ))}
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
