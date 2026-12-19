import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// findBy*/waitFor default to 1 s, which navigation-plus-refetch flows can exceed when the whole suite
// runs in parallel; a longer ceiling only matters for tests that would otherwise fail.
configure({ asyncUtilTimeout: 3000 });

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
