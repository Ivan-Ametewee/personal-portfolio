import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/use-online-status';

const MESSAGES = {
  public: 'Pages you opened before are shown from saved copies and may be out of date. Sending a message needs a connection.',
  admin: 'Changes cannot be saved and lists may be out of date until you reconnect.',
} as const;

/** A banner shown while the browser is offline. The polite live region stays mounted so the change is announced;
 * it has no status role, which is reserved for confirmations. */
export function OfflineIndicator({ context }: { context: keyof typeof MESSAGES }) {
  const online = useOnlineStatus();
  return (
    <div aria-live="polite">
      {!online && (
        <div className={context === 'public' ? 'border-b bg-muted py-2 text-sm' : 'border-b bg-muted px-4 py-2 text-sm sm:px-6'}>
          <p className={context === 'public' ? 'container-page flex items-start gap-2' : 'flex items-start gap-2'}>
            <WifiOff aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              <strong className="font-semibold">You are offline.</strong> {MESSAGES[context]}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
