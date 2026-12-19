import { useState } from 'react';
import { cn } from 'cn';
import { CONTRIBUTION, ENGAGEMENT_STEPS, SOLUTION_AREAS } from '../../data/enterprise';

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/** Explorer of enterprise solution areas and engagement work (default export for lazy loading). */
export default function EnterpriseSolutionsDemo() {
  const [selectedId, setSelectedId] = useState(SOLUTION_AREAS[0]!.id);
  const area = SOLUTION_AREAS.find((a) => a.id === selectedId)!;

  return (
    <div className="grid grid-cols-1 gap-6">
      <section aria-labelledby="enterprise-areas" className="min-w-0 rounded-lg border bg-card p-5">
        <h2 id="enterprise-areas" className="text-lg font-semibold">
          Solution areas
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose an area to see what customers typically need and what a demonstration covers.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div role="group" aria-label="Solution areas" className="flex flex-col gap-2">
            {SOLUTION_AREAS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={a.id === selectedId}
                onClick={() => setSelectedId(a.id)}
                className={cn(
                  'min-h-11 rounded-md border px-3 py-2 text-left text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  a.id === selectedId ? 'border-primary bg-accent text-accent-foreground' : 'hover:bg-accent/50',
                )}
              >
                {a.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="space-y-4">
            <h3 className="text-xl font-semibold">{area.name}</h3>
            <p>{area.summary}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <List title="Typical requirements" items={area.requirements} />
              <List title="What a demonstration covers" items={area.demonstration} />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="enterprise-process" className="min-w-0 rounded-lg border bg-card p-5">
        <h2 id="enterprise-process" className="text-lg font-semibold">
          How an engagement usually runs
        </h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-5">
          {ENGAGEMENT_STEPS.map((step, i) => (
            <li key={step.title} className="rounded-md border p-3">
              <p className="text-sm font-semibold">
                {i + 1}. {step.title}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="enterprise-role" className="min-w-0 rounded-lg border bg-card p-5">
        <h2 id="enterprise-role" className="text-lg font-semibold">
          My role
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {CONTRIBUTION.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          This page describes my own work in general terms. Customer names, configurations and outcomes are left out, and it is not endorsed by Huawei.
          Huawei and IdeaHub are trademarks of their owner.
        </p>
      </section>
    </div>
  );
}
