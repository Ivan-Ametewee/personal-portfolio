import { useState } from 'react';
import type { RegisterSWOptions } from 'vite-plugin-pwa/types';

/** Test stand-in for virtual:pwa-register/react: no service worker, nothing to update. */
export function useRegisterSW(_options?: RegisterSWOptions) {
  return {
    needRefresh: useState(false),
    offlineReady: useState(false),
    updateServiceWorker: async (_reload?: boolean) => {},
  };
}
