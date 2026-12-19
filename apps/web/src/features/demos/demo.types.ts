import type { ComponentType } from 'react';

/** A demo module: its own code chunk, loaded only when the demo is opened. */
export type DemoModule = { default: ComponentType };

type DemoMetadata = {
  /** URL segment: /demos/:slug */
  slug: string;
  name: string;
  /** What the demo shows, in a sentence or two. */
  description: string;
  /** Slug of the project case study the demo belongs to. */
  projectSlug: string;
  /** What is simulated, shown prominently on the demo page. */
  simulationLabel: string;
  /** Lead-in for the notice; defaults to 'Simulated data.' for pages that are not simulations. */
  noticeTitle?: string;
};

/** Only available demos have code to load; others are listed but never linked. */
export type DemoDefinition = DemoMetadata & ({ availability: 'available'; load: () => Promise<DemoModule> } | { availability: 'coming-soon' });
export type AvailableDemo = Extract<DemoDefinition, { availability: 'available' }>;
