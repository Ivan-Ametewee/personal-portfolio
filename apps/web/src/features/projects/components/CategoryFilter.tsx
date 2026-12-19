import { cn } from 'cn';
import type { ProjectCategory } from '../projects.types';

type Props = { categories: ProjectCategory[]; selected?: string; onSelect: (slug: string | undefined) => void };

/** Single-choice category toggles; "All" clears the filter. */
export function CategoryFilter({ categories, selected, onSelect }: Props) {
  const options = [{ slug: undefined, name: 'All' }, ...categories];
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.slug === selected;
        return (
          <button
            key={option.slug ?? 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.slug)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
              active ? 'border-foreground bg-foreground text-background' : 'border-input text-foreground hover:bg-secondary',
            )}
          >
            {option.name}
          </button>
        );
      })}
    </div>
  );
}
