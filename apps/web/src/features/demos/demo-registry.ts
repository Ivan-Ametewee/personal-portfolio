import type { DemoDefinition } from './demo.types';

/** Every demo, in display order. Each `load` is a dynamic import so demos are bundled separately. */
export const demos: readonly DemoDefinition[] = [];

export const findDemo = (slug: string | undefined) => demos.find((demo) => demo.slug === slug);
