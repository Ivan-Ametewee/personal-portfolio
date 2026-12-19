import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState, describeError } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { PROFICIENCY_LABELS } from '@/features/skills/skills.api';
import { useAdminSkills, useDeleteSkill, useSaveSkill, useSkillCategoryOptions } from '../admin-skills.api';
import { SkillForm } from '../components/SkillForm';
import { type AdminSkill, emptySkillForm, toSkillFormValues } from '../skill-form.schema';

type Editing = { kind: 'new' } | { kind: 'edit'; id: string } | null;

function SaveForm({
  skill,
  categories,
  onDone,
}: {
  skill?: AdminSkill;
  categories: { id: string; name: string }[];
  onDone: (notice: string) => void;
}) {
  const save = useSaveSkill(skill?.id);
  return (
    <SkillForm
      categories={categories}
      defaultValues={skill ? toSkillFormValues(skill) : emptySkillForm()}
      submitLabel={skill ? 'Save changes' : 'Add skill'}
      onCancel={() => onDone('')}
      onSubmit={async (values) => {
        const saved = await save.mutateAsync(values);
        onDone(skill ? `Saved “${saved.name}”.` : `Added “${saved.name}”.`);
      }}
    />
  );
}

/** Skills in API order (category, then display order), grouped by category. */
function groupByCategory(skills: AdminSkill[]) {
  const groups = new Map<string, { name: string; skills: AdminSkill[] }>();
  for (const skill of skills) {
    const group = groups.get(skill.category.id) ?? { name: skill.category.name, skills: [] };
    group.skills.push(skill);
    groups.set(skill.category.id, group);
  }
  return [...groups.entries()];
}

export function AdminSkillsPage() {
  const skills = useAdminSkills();
  const categories = useSkillCategoryOptions();
  const remove = useDeleteSkill();
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState('');
  const categoryOptions = categories.data ?? [];

  const finish = (message: string) => {
    setEditing(null);
    setNotice(message);
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Skills</h1>
        {editing?.kind !== 'new' && (
          <Button onClick={() => setEditing({ kind: 'new' })}>
            <Plus aria-hidden="true" />
            Add skill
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
          The skill was not deleted. {describeError(remove.error)}
        </p>
      )}

      {editing?.kind === 'new' && (
        <section aria-label="New skill" className="mt-6 rounded-lg border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold">New skill</h2>
          <SaveForm categories={categoryOptions} onDone={finish} />
        </section>
      )}

      <div className="mt-8 space-y-8">
        {skills.isPending && <LoadingState label="Loading skills…" />}
        {skills.isError && <ErrorState title="Skills could not be loaded" error={skills.error} onRetry={() => void skills.refetch()} />}
        {skills.data?.length === 0 && editing?.kind !== 'new' && (
          <EmptyState title="No skills yet" description="Add a skill to show it on the public About page." />
        )}
        {skills.data &&
          groupByCategory(skills.data).map(([categoryId, group]) => (
            <section key={categoryId} aria-labelledby={`skill-group-${categoryId}`}>
              <h2 id={`skill-group-${categoryId}`} className="text-lg font-semibold">
                {group.name}
              </h2>
              <ul className="mt-3 divide-y rounded-lg border">
                {group.skills.map((skill) => (
                  <li key={skill.id} className="p-4">
                    {editing?.kind === 'edit' && editing.id === skill.id ? (
                      <section aria-label={`Edit ${skill.name}`}>
                        <SaveForm skill={skill} categories={categoryOptions} onDone={finish} />
                      </section>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="font-medium">{skill.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {PROFICIENCY_LABELS[skill.proficiencyLevel]}, order {skill.displayOrder}, {skill.published ? 'shown publicly' : 'hidden'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => setEditing({ kind: 'edit', id: skill.id })}>
                            Edit<span className="sr-only"> {skill.name}</span>
                          </Button>
                          <ConfirmDelete
                            itemName={skill.name}
                            pending={remove.isPending && remove.variables === skill.id}
                            onConfirm={() => remove.mutate(skill.id, { onSuccess: () => setNotice(`Deleted “${skill.name}”.`) })}
                          />
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </div>
  );
}
