import type { ReactNode } from 'react';

/** Title block shared by public pages: the page's only h1. */
export function PageHeader({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <header className="container-page pt-section">
      <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
      {description && <p className="mt-4 max-w-reading text-lg text-muted-foreground">{description}</p>}
    </header>
  );
}
