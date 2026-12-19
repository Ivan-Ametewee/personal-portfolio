import { FlaskConical } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { DemoDefinition } from '../demo.types';

/** Shared frame for every demo: what it is, that it is simulated, and the way back to the project. */
export function DemoLayout({ demo, children }: { demo: DemoDefinition; children: ReactNode }) {
  return (
    <article aria-labelledby="demo-title" className="container-page pt-12 pb-section">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 text-sm">
          <li>
            <Link to="/projects" className="font-medium text-primary underline-offset-4 hover:underline">
              Projects
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted-foreground">
            /
          </li>
          <li>
            <Link to={`/projects/${demo.projectSlug}`} className="font-medium text-primary underline-offset-4 hover:underline">
              {demo.name} project
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted-foreground">
            /
          </li>
          <li aria-current="page" className="text-muted-foreground">
            Demo
          </li>
        </ol>
      </nav>
      <h1 id="demo-title" className="mt-6 text-4xl font-semibold">
        {demo.name} demo
      </h1>
      <p className="mt-3 max-w-reading text-lg text-muted-foreground">{demo.description}</p>
      <p
        role="note"
        className="mt-6 flex max-w-reading items-start gap-3 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground"
      >
        <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong className="font-semibold">{demo.noticeTitle ?? 'Simulated data.'}</strong> {demo.simulationLabel}
          {demo.noticeTitle ? '' : ' Everything runs in your browser.'}
        </span>
      </p>
      <div className="mt-10">{children}</div>
    </article>
  );
}
