import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';

const DEBOUNCE_MS = 300;
const MAX_LENGTH = 100;

type Props = { value: string; onSearch: (value: string | undefined) => void };

/** Search box that applies its text after a short pause or on Enter; `value` is the applied search from the URL. */
export function ProjectSearch({ value, onSearch }: Props) {
  const [draft, setDraft] = useState(value);
  const [appliedValue, setAppliedValue] = useState(value);

  // Follow outside changes (Back, "Show all projects") without fighting the text being typed.
  if (value !== appliedValue) {
    setAppliedValue(value);
    if (draft.trim() !== value) setDraft(value);
  }

  useEffect(() => {
    const next = draft.trim();
    if (next === value) return;
    const timer = setTimeout(() => onSearch(next || undefined), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, value, onSearch]);

  return (
    <form
      role="search"
      className="relative w-full sm:max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft.trim() || undefined);
      }}
    >
      <label htmlFor="project-search" className="sr-only">
        Search projects
      </label>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id="project-search"
        type="search"
        enterKeyHint="search"
        maxLength={MAX_LENGTH}
        placeholder="Search projects"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="h-10 pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {draft && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setDraft('');
            onSearch(undefined);
          }}
          className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
    </form>
  );
}
