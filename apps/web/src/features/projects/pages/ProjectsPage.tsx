import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/lib/seo/use-page-meta';
import { CategoryFilter } from '../components/CategoryFilter';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectSearch } from '../components/ProjectSearch';
import { useProjectCategories, useProjects } from '../projects.api';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || undefined;
  const search = searchParams.get('search')?.trim() || undefined;
  const filtered = Boolean(category || search);
  const projects = useProjects({ category, search });
  const categories = useProjectCategories();
  usePageMeta({
    title: 'Projects',
    path: '/projects',
    description: 'Mobile, web, automation and networking projects, including prototypes and work in progress.',
  });

  // Each filter change is a history entry, so Back undoes it; typing a search replaces instead.
  const updateFilter = useCallback(
    (key: string, value: string | undefined, replace = false) =>
      setSearchParams(
        (params) => {
          const next = new URLSearchParams(params);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace },
      ),
    [setSearchParams],
  );
  const applySearch = useCallback((value: string | undefined) => updateFilter('search', value, true), [updateFilter]);
  const clearFilters = () => setSearchParams({});

  return (
    <div className="pb-section">
      <PageHeader title="Projects" description="Mobile, web, automation and networking work, including prototypes and projects still in progress." />
      <div className="container-page flex flex-col gap-4 pt-10 lg:flex-row lg:items-center lg:justify-between">
        <ProjectSearch value={search ?? ''} onSearch={applySearch} />
        {categories.data && categories.data.length > 0 && (
          <CategoryFilter categories={categories.data} selected={category} onSelect={(slug) => updateFilter('category', slug)} />
        )}
      </div>
      <section aria-label="Project catalogue" className="container-page pt-10">
        {projects.isPending && <LoadingState label="Loading projects…" />}
        {projects.isError && !projects.data && (
          <ErrorState title="Projects could not be loaded" error={projects.error} onRetry={() => void projects.refetch()} />
        )}
        {projects.data?.length === 0 &&
          (filtered ? (
            <EmptyState
              title="No matching projects"
              description="Try a different search or category, or show every project."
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
