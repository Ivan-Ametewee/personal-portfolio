import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Props = { itemName: string; onConfirm: () => void; pending?: boolean };

/** Delete button that asks for an inline confirmation before calling onConfirm. */
export function ConfirmDelete({ itemName, onConfirm, pending = false }: Props) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        Delete<span className="sr-only"> {itemName}</span>
      </Button>
    );
  }
  return (
    <span role="group" aria-label={`Confirm deleting ${itemName}`} className="inline-flex flex-wrap items-center gap-2">
      <span className="text-sm">Delete permanently?</span>
      <Button variant="destructive" size="sm" disabled={pending} onClick={onConfirm}>
        {pending ? 'Deleting…' : 'Delete'}
      </Button>
      <Button variant="ghost" size="sm" disabled={pending} onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </span>
  );
}
