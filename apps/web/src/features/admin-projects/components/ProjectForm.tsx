import { type ComponentProps, type ReactNode, useEffect, useState } from 'react';
import { type Control, Controller, useController } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { PROJECT_STATUS_LABELS, PROJECT_TYPE_LABELS } from '@/features/projects/project-status';
import { useProjectCategories } from '@/features/projects/projects.api';
import { ApiError } from '@/lib/api/api-error';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { slugify } from '@/lib/slugify';
import { useTechnologyOptions } from '../admin-projects.api';
import { PROJECT_STATUSES, PROJECT_TYPES, type ProjectFormFields, type ProjectFormValues, projectFormSchema } from '../project-form.schema';

const FIELDS = Object.keys(projectFormSchema.shape) as ProjectFormFields[];

type Props = {
  mode: 'create' | 'edit';
  defaultValues: ProjectFormValues;
  /** Saves the values; throw the ApiError on failure so it can be shown on the form. */
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  submitLabel: string;
};

/**
 * Select bound through useController: register() reads the DOM value back on mount, which loses
 * the saved value when options (such as categories) load after the form.
 */
function SelectField({
  control,
  name,
  ...props
}: { control: Control<ProjectFormValues>; name: 'categoryId' | 'status' | 'projectType' } & Omit<ComponentProps<'select'>, 'name'>) {
  const {
    field: { ref, ...field },
  } = useController({ control, name });
  return <NativeSelect {...props} ref={ref} name={field.name} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />;
}

function Fieldset({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-6 border-t pt-6">
      <legend className="-mt-3 bg-background pr-3 text-lg font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}

export function ProjectForm({ mode, defaultValues, onSubmit, submitLabel }: Props) {
  const form = useZodForm(projectFormSchema, { defaultValues });
  const { errors, isSubmitting, dirtyFields } = form.formState;
  const [submitError, setSubmitError] = useState<unknown>(null);
  const categories = useProjectCategories();
  const technologies = useTechnologyOptions();

  // New projects get a slug from the title until the slug is edited by hand.
  const title = form.watch('title');
  useEffect(() => {
    if (mode === 'create' && !dirtyFields.slug) form.setValue('slug', slugify(title));
  }, [mode, title, dirtyFields.slug, form]);

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CONFLICT') {
        form.setError('slug', { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (!applyApiFieldErrors(error, form.setError, FIELDS)) {
        setSubmitError(error);
      }
    }
  });

  const text = (name: 'title' | 'slug' | 'repositoryUrl' | 'liveUrl', label: string, props: ComponentProps<'input'> = {}, hint?: string) => (
    <FormField label={label} error={errors[name]?.message} hint={hint}>
      {(control) => <Input {...control} {...form.register(name)} {...props} />}
    </FormField>
  );
  const area = (
    name: 'shortDescription' | 'overview' | 'problemStatement' | 'solution' | 'contribution',
    label: string,
    rows: number,
    hint?: string,
  ) => (
    <FormField label={label} error={errors[name]?.message} hint={hint}>
      {(control) => <Textarea {...control} {...form.register(name)} rows={rows} />}
    </FormField>
  );

  return (
    <form noValidate onSubmit={submit} className="max-w-3xl space-y-10">
      {submitError !== null && (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium">The project was not saved.</p>
          <p className="mt-1 text-muted-foreground">{describeError(submitError)}</p>
        </div>
      )}

      <Fieldset legend="Basics">
        {text('title', 'Title', { maxLength: 180 })}
        {text('slug', 'Slug', { autoCapitalize: 'off', spellCheck: false }, 'Used in the project address, e.g. /projects/autodoc.')}
        {area('shortDescription', 'Short description', 2, 'Shown on project cards. Up to 400 characters.')}
      </Fieldset>

      <Fieldset legend="Case study">
        {area('overview', 'Overview', 5)}
        {area('problemStatement', 'Problem statement (optional)', 4)}
        {area('solution', 'Solution (optional)', 4)}
        {area('contribution', 'My contribution (optional)', 4)}
      </Fieldset>

      <Fieldset legend="Classification">
        <div className="grid gap-6 sm:grid-cols-3">
          <FormField label="Category" error={errors.categoryId?.message}>
            {(control) => (
              <SelectField {...control} control={form.control} name="categoryId">
                <option value="">No category</option>
                {categories.data?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </SelectField>
            )}
          </FormField>
          <FormField label="Status" error={errors.status?.message}>
            {(control) => (
              <SelectField {...control} control={form.control} name="status">
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {PROJECT_STATUS_LABELS[status]}
                  </option>
                ))}
              </SelectField>
            )}
          </FormField>
          <FormField label="Project type" error={errors.projectType?.message}>
            {(control) => (
              <SelectField {...control} control={form.control} name="projectType">
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {PROJECT_TYPE_LABELS[type]}
                  </option>
                ))}
              </SelectField>
            )}
          </FormField>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField label="Start date (optional)" error={errors.startDate?.message}>
            {(control) => <Input {...control} {...form.register('startDate')} type="date" />}
          </FormField>
          <FormField label="End date (optional)" error={errors.endDate?.message}>
            {(control) => <Input {...control} {...form.register('endDate')} type="date" />}
          </FormField>
        </div>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" {...form.register('featured')} className="size-4 accent-primary" />
            Feature on the homepage
          </label>
          {mode === 'create' && (
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" {...form.register('published')} className="size-4 accent-primary" />
              Publish now (otherwise saved as a draft)
            </label>
          )}
        </div>
      </Fieldset>

      <Fieldset legend="Links">
        {text('repositoryUrl', 'Repository URL (optional)', { type: 'url', inputMode: 'url', autoCapitalize: 'off', spellCheck: false })}
        {text('liveUrl', 'Live URL (optional)', { type: 'url', inputMode: 'url', autoCapitalize: 'off', spellCheck: false })}
      </Fieldset>

      <Fieldset legend="Technologies">
        {technologies.isError && <p className="text-sm text-destructive">Technologies could not be loaded. Reload the page to try again.</p>}
        <Controller
          control={form.control}
          name="technologyIds"
          render={({ field }) => (
            <div role="group" aria-label="Technologies" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {technologies.data?.map((tech) => (
                <label key={tech.id} className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={field.value.includes(tech.id)}
                    onChange={(event) =>
                      field.onChange(event.target.checked ? [...field.value, tech.id] : field.value.filter((id) => id !== tech.id))
                    }
                  />
                  {tech.name}
                </label>
              ))}
            </div>
          )}
        />
        {errors.technologyIds?.message && <p className="text-sm text-destructive">{errors.technologyIds.message}</p>}
      </Fieldset>

      <div className="flex flex-wrap gap-3 border-t pt-6">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
