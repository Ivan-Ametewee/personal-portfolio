import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState, describeError } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { formatDateRange } from '@/lib/formatters';
import { useAdminEducation, useDeleteEducation, useSaveEducation } from '../admin-education.api';
import { EducationForm } from '../components/EducationForm';
import { type AdminEducation, EMPTY_EDUCATION_FORM, toEducationFormValues } from '../education-form.schema';

type Editing = { kind: 'new' } | { kind: 'edit'; id: string } | null;

function SaveForm({ record, onDone }: { record?: AdminEducation; onDone: (notice: string) => void }) {
  const save = useSaveEducation(record?.id);
  return (
    <EducationForm
      defaultValues={record ? toEducationFormValues(record) : EMPTY_EDUCATION_FORM}
      submitLabel={record ? 'Save changes' : 'Add education'}
      onCancel={() => onDone('')}
      onSubmit={async (values) => {
        const saved = await save.mutateAsync(values);
        onDone(record ? `Saved “${saved.qualification}”.` : `Added “${saved.qualification}”.`);
      }}
    />
  );
}

export function AdminEducationPage() {
  const records = useAdminEducation();
  const remove = useDeleteEducation();
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState('');

  const finish = (message: string) => {
    setEditing(null);
    setNotice(message);
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Education</h1>
        {editing?.kind !== 'new' && (
          <Button onClick={() => setEditing({ kind: 'new' })}>
            <Plus aria-hidden="true" />
            Add education
          </Button>
        )}
      </div>

      {notice && (
        <p role="status" className="mt-6 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
          {notice}
        </p>
      )}
      {remove.isError && (
        <p role="alert" className="mt-6 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
          The record was not deleted. {describeError(remove.error)}
        </p>
      )}

      {editing?.kind === 'new' && (
        <section aria-label="New education" className="mt-6 rounded-lg border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold">New education</h2>
          <SaveForm onDone={finish} />
        </section>
      )}

      <div className="mt-8">
        {records.isPending && <LoadingState label="Loading education…" />}
        {records.isError && <ErrorState title="Education could not be loaded" error={records.error} onRetry={() => void records.refetch()} />}
        {records.data?.length === 0 && editing?.kind !== 'new' && (
          <EmptyState title="No education records yet" description="Add a qualification to show it on the public About page." />
        )}
        {records.data && records.data.length > 0 && (
          <ul className="divide-y rounded-lg border">
            {records.data.map((record) => (
              <li key={record.id} className="p-4">
                {editing?.kind === 'edit' && editing.id === record.id ? (
                  <section aria-label={`Edit ${record.qualification}`}>
                    <h2 className="mb-4 text-lg font-semibold">Edit {record.qualification}</h2>
                    <SaveForm record={record} onDone={finish} />
                  </section>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-semibold">{record.qualification}</h2>
                      <p className="text-sm">{record.institution}</p>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                        {formatDateRange(record.startDate, record.endDate) && (
                          <span className="tabular-nums">{formatDateRange(record.startDate, record.endDate)}</span>
                        )}
                        <span>{record.published ? 'Shown publicly' : 'Hidden'}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditing({ kind: 'edit', id: record.id })}>
                        Edit<span className="sr-only"> {record.qualification}</span>
                      </Button>
                      <ConfirmDelete
                        itemName={record.qualification}
                        pending={remove.isPending && remove.variables === record.id}
                        onConfirm={() => remove.mutate(record.id, { onSuccess: () => setNotice(`Deleted “${record.qualification}”.`) })}
                      />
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
