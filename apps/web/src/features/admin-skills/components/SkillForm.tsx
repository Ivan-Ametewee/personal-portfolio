import { type ComponentProps, useState } from 'react';
import { type Control, useController } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { PROFICIENCY_LABELS } from '@/features/skills/skills.api';
import { ApiError } from '@/lib/api/api-error';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { PROFICIENCY_LEVELS, type SkillFormValues, skillFormSchema } from '../skill-form.schema';

const FIELDS = Object.keys(skillFormSchema.shape) as (keyof SkillFormValues)[];

/** Controlled select (see ProjectForm): options may load after the form mounts. */
function Select({
  control,
  name,
  ...props
}: { control: Control<SkillFormValues>; name: 'categoryId' | 'proficiencyLevel' } & Omit<ComponentProps<'select'>, 'name'>) {
  const {
    field: { ref, ...field },
  } = useController({ control, name });
  return <NativeSelect {...props} ref={ref} name={field.name} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />;
}

type Props = {
  defaultValues: SkillFormValues;
  categories: { id: string; name: string }[];
  submitLabel: string;
  onSubmit: (values: SkillFormValues) => Promise<void>;
  onCancel: () => void;
};

export function SkillForm({ defaultValues, categories, submitLabel, onSubmit, onCancel }: Props) {
  const form = useZodForm(skillFormSchema, { defaultValues });
  const { errors, isSubmitting } = form.formState;
  const [submitError, setSubmitError] = useState<unknown>(null);

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CONFLICT') {
        form.setError('name', { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (!applyApiFieldErrors(error, form.setError, FIELDS)) {
        setSubmitError(error);
      }
    }
  });

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      {submitError !== null && (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium">The skill was not saved.</p>
          <p className="mt-1 text-muted-foreground">{describeError(submitError)}</p>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-3">
        <FormField label="Name" error={errors.name?.message}>
          {(control) => <Input {...control} {...form.register('name')} maxLength={120} />}
        </FormField>
        <FormField label="Category" error={errors.categoryId?.message}>
          {(control) => (
            <Select {...control} control={form.control} name="categoryId">
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField label="Proficiency" error={errors.proficiencyLevel?.message}>
          {(control) => (
            <Select {...control} control={form.control} name="proficiencyLevel">
              {PROFICIENCY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {PROFICIENCY_LABELS[level]}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>
      <FormField label="Description (optional)" error={errors.description?.message}>
        {(control) => <Textarea {...control} {...form.register('description')} rows={2} />}
      </FormField>
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <FormField label="Display order" error={errors.displayOrder?.message} hint="Lower numbers appear first within the category.">
          {(control) => <Input {...control} {...form.register('displayOrder')} inputMode="numeric" />}
        </FormField>
        <label className="flex items-center gap-3 pb-2 text-sm">
          <input type="checkbox" className="size-4 accent-primary" {...form.register('published')} />
          Show on the public site
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
