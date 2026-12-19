import { useEffect, useMemo, useState } from 'react';
import { useController } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { TECHNOLOGY_CATEGORY_LABELS } from '@/features/projects/project-status';
import { ApiError } from '@/lib/api/api-error';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { slugify } from '@/lib/slugify';
import { type AdminTechnology, TECHNOLOGY_CATEGORIES, type TechnologyFormValues, technologyFormSchema } from '../technology-form.schema';

const FIELDS: (keyof TechnologyFormValues)[] = ['name', 'slug', 'category', 'iconUrl', 'websiteUrl'];

type Props = {
  /** The technology being edited, if any; it is excluded from the duplicate check. */
  current?: AdminTechnology;
  others: AdminTechnology[];
  defaultValues: TechnologyFormValues;
  submitLabel: string;
  onSubmit: (values: TechnologyFormValues) => Promise<void>;
  onCancel: () => void;
};

export function TechnologyForm({ current, others, defaultValues, submitLabel, onSubmit, onCancel }: Props) {
  const schema = useMemo(() => {
    const rest = others.filter((t) => t.id !== current?.id);
    return technologyFormSchema({ names: new Set(rest.map((t) => t.name.toLowerCase())), slugs: new Set(rest.map((t) => t.slug)) });
  }, [others, current?.id]);
  const form = useZodForm(schema, { defaultValues });
  const { errors, isSubmitting, dirtyFields } = form.formState;
  const [submitError, setSubmitError] = useState<unknown>(null);
  const category = useController({ control: form.control, name: 'category' }).field;

  // New technologies get a slug from the name until the slug is edited by hand.
  const name = form.watch('name');
  useEffect(() => {
    if (!current && !dirtyFields.slug) form.setValue('slug', slugify(name, 140));
  }, [current, name, dirtyFields.slug, form]);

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
          <p className="font-medium">The technology was not saved.</p>
          <p className="mt-1 text-muted-foreground">{describeError(submitError)}</p>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-3">
        <FormField label="Name" error={errors.name?.message}>
          {(control) => <Input {...control} {...form.register('name')} maxLength={120} />}
        </FormField>
        <FormField label="Slug" error={errors.slug?.message}>
          {(control) => <Input {...control} {...form.register('slug')} autoCapitalize="off" spellCheck={false} maxLength={140} />}
        </FormField>
        <FormField label="Category" error={errors.category?.message}>
          {(control) => (
            <NativeSelect
              {...control}
              ref={category.ref}
              name={category.name}
              value={category.value}
              onChange={category.onChange}
              onBlur={category.onBlur}
            >
              {TECHNOLOGY_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {TECHNOLOGY_CATEGORY_LABELS[value]}
                </option>
              ))}
            </NativeSelect>
          )}
        </FormField>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Website URL (optional)" error={errors.websiteUrl?.message}>
          {(control) => <Input {...control} {...form.register('websiteUrl')} type="url" inputMode="url" autoCapitalize="off" spellCheck={false} />}
        </FormField>
        <FormField label="Icon URL (optional)" error={errors.iconUrl?.message}>
          {(control) => <Input {...control} {...form.register('iconUrl')} type="url" inputMode="url" autoCapitalize="off" spellCheck={false} />}
        </FormField>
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
