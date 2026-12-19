import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '@/components/ui/button';

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

/**
 * Registers the service worker and offers a new version once it has been downloaded. The new version only
 * takes over when the visitor reloads, so a page never mixes files from two builds.
 */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      // Long-lived tabs and installed apps also look for new versions, not only on navigation.
      setInterval(() => {
        if (navigator.onLine) void registration.update();
      }, UPDATE_CHECK_INTERVAL_MS);
    },
  });

  return (
    <div aria-live="polite">
      {needRefresh && (
        <div
          role="region"
          aria-label="Update available"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-lg border bg-card p-4 text-sm shadow-overlay"
        >
          <p className="min-w-0 flex-1">A new version of this site is available. Reload to use it.</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => void updateServiceWorker(true)}>
              <RefreshCw aria-hidden="true" />
              Reload
            </Button>
            <Button size="icon" variant="ghost" aria-label="Dismiss" onClick={() => setNeedRefresh(false)}>
              <X aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
