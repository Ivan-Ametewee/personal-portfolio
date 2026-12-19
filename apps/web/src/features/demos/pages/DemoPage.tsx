import { type ComponentType, Suspense, lazy } from 'react';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { LoadingState } from '@/components/shared/LoadingState';
import { usePageMeta } from '@/lib/seo/use-page-meta';
import { DemoErrorBoundary } from '../components/DemoErrorBoundary';
import { DemoLayout } from '../components/DemoLayout';
import { demoPath, findDemo } from '../demo-registry';
import type { AvailableDemo as DemoDefinition } from '../demo.types';

/** One lazy component per demo, created once so React keeps it between renders. */
const lazyDemos = new Map<string, ComponentType>();
function lazyDemo(demo: DemoDefinition) {
  if (!lazyDemos.has(demo.slug)) lazyDemos.set(demo.slug, lazy(demo.load));
  return lazyDemos.get(demo.slug)!;
}

function LoadFailed({ demo }: { demo: DemoDefinition }) {
  return (
    <div role="alert" className="max-w-reading rounded-lg border p-6">
      <h2 className="text-lg font-semibold">The demo could not load</h2>
      <p className="mt-2 text-muted-foreground">
        Check your connection and reload the page. The{' '}
        <Link to={`/projects/${demo.projectSlug}`} className="underline underline-offset-4">
          project case study
        </Link>{' '}
        describes the same work.
      </p>
    </div>
  );
}

function Demo({ demo }: { demo: DemoDefinition }) {
  usePageMeta({ title: `${demo.name} demo`, description: demo.description, path: demoPath(demo) });
  const Simulation = lazyDemo(demo);
  return (
    <DemoLayout demo={demo}>
      <DemoErrorBoundary fallback={<LoadFailed demo={demo} />}>
        <Suspense fallback={<LoadingState label="Loading the demo…" />}>
          {/* lazyDemo returns the same cached component for a demo on every render, so its state is kept. */}
          {/* eslint-disable-next-line react-hooks/static-components */}
          <Simulation />
        </Suspense>
      </DemoErrorBoundary>
    </DemoLayout>
  );
}

export function DemoPage() {
  const { demoSlug } = useParams();
  const demo = findDemo(demoSlug);
  if (!demo) {
    return (
      <NotFoundPage
        title="Demo not found"
        description="This demo does not exist or is not available yet."
        backTo="/projects"
        backLabel="Browse projects"
      />
    );
  }
  return <Demo key={demo.slug} demo={demo} />;
}
