import type { ComponentType } from 'react';

/** A demo module: its own code chunk, loaded only when the demo is opened. */
export type DemoModule = { default: ComponentType };

export type DemoDefinition = {
  /** URL segment: /demos/:slug */
  slug: string;
  name: string;
  /** What the demo shows, in a sentence or two. */
  description: string;
  /** Slug of the project case study the demo belongs to. */
  projectSlug: string;
  load: () => Promise<DemoModule>;
};
