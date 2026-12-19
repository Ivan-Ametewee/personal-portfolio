import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState, describeError } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { TECHNOLOGY_CATEGORY_LABELS } from '@/features/projects/project-status';
import { useAdminTechnologies, useDeleteTechnology, useSaveTechnology } from '../admin-technologies.api';
import { TechnologyForm } from '../components/TechnologyForm';
import { type AdminTechnology, EMPTY_TECHNOLOGY_FORM, toTechnologyFormValues } from '../technology-form.schema';

type Editing = { kind: 'new' } | { kind: 'edit'; id: string } | null;

function SaveForm({ current, all, onDone }: { current?: AdminTechnology; all: AdminTechnology[]; onDone: (notice: string) => void }) {
  const save = useSaveTechnology(current?.id);
  return (
    <TechnologyForm
      current={current}
      others={all}
      defaultValues={current ? toTechnologyFormValues(current) : EMPTY_TECHNOLOGY_FORM}
      submitLabel={current ? 'Save changes' : 'Add technology'}
      onCancel={() => onDone('')}
      onSubmit={async (values) => {
        const saved = await save.mutateAsync(values);
        onDone(current ? `Saved “${saved.name}”.` : `Added “${saved.name}”.`);
      }}
    />
  );
}

const usage = (count: number) => (count === 0 ? 'Not used by any project' : `Used by ${count} project${count === 1 ? '' : 's'}`);

export function AdminTechnologiesPage() {
  const technologies = useAdminTechnologies();
  const remove = useDeleteTechnology();
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState('');
  const all = technologies.data ?? [];

  const finish = (message: string) => {
    setEditing(null);
    setNotice(message);
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Technologies</h1>
        {editing?.kind !== 'new' && (
          <Button onClick={() => setEditing({ kind: 'new' })}>
            <Plus aria-hidden="true" />
            Add technology
          </Button>
        )}
      </div>
      <p className="mt-2 max-w-reading text-sm text-muted-foreground">
        Technologies are linked to projects. Renaming one updates every project that uses it; a technology in use cannot be deleted.
      </p>

      {notice && (
        <p role="status" className="mt-6 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
          {notice}
        </p>
      )}
      {remove.isError && (
        <p role="alert" className="mt-6 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
          The technology was not deleted. {describeError(remove.error)}
        </p>
      )}

      {editing?.kind === 'new' && (
        <section aria-label="New technology" className="mt-6 rounded-lg border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold">New technology</h2>
          <SaveForm all={all} onDone={finish} />
        </section>
      )}

      <div className="mt-8">
        {technologies.isPending && <LoadingState label="Loading technologies…" />}
        {technologies.isError && (
          <ErrorState title="Technologies could not be loaded" error={technologies.error} onRetry={() => void technologies.refetch()} />
        )}
        {technologies.data?.length === 0 && editing?.kind !== 'new' && (
          <EmptyState title="No technologies yet" description="Add technologies to link them to projects." />
        )}
        {all.length > 0 && (
          <ul className="divide-y rounded-lg border">
            {all.map((tech) => (
              <li key={tech.id} className="p-4">
                {editing?.kind === 'edit' && editing.id === tech.id ? (
                  <section aria-label={`Edit ${tech.name}`}>
                    <SaveForm current={tech} all={all} onDone={finish} />
                  </section>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-medium">{tech.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {TECHNOLOGY_CATEGORY_LABELS[tech.category]}, {usage(tech.projectCount)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditing({ kind: 'edit', id: tech.id })}>
                        Edit<span className="sr-only"> {tech.name}</span>
                      </Button>
                      {tech.projectCount === 0 && (
                        <ConfirmDelete
                          itemName={tech.name}
                          pending={remove.isPending && remove.variables === tech.id}
                          onConfirm={() => remove.mutate(tech.id, { onSuccess: () => setNotice(`Deleted “${tech.name}”.`) })}
                        />
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
