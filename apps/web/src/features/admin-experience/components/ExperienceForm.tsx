import { useState } from 'react';
import { useController } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { EMPLOYMENT_TYPE_LABELS } from '@/features/experience/experience.api';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { EMPLOYMENT_TYPES, type ExperienceFormValues, experienceFormSchema } from '../experience-form.schema';

const FIELDS = Object.keys(experienceFormSchema.shape) as (keyof ExperienceFormValues)[];

type Props = {
  defaultValues: ExperienceFormValues;
  submitLabel: string;
  /** Saves the values; throw the ApiError on failure so it can be shown on the form. */
  onSubmit: (values: ExperienceFormValues) => Promise<void>;
  onCancel: () => void;
};

export function ExperienceForm({ defaultValues, submitLabel, onSubmit, onCancel }: Props) {
  const form = useZodForm(experienceFormSchema, { defaultValues });
  const { errors, isSubmitting } = form.formState;
  const [submitError, setSubmitError] = useState<unknown>(null);
  const employmentType = useController({ control: form.control, name: 'employmentType' }).field;
  const current = form.watch('current');

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      if (!applyApiFieldErrors(error, form.setError, FIELDS)) setSubmitError(error);
    }
  });

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      {submitError !== null && (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium">The record was not saved.</p>
          <p className="mt-1 text-muted-foreground">{describeError(submitError)}</p>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Position" error={errors.position?.message}>
          {(control) => <Input {...control} {...form.register('position')} maxLength={180} />}
        </FormField>
        <FormField label="Organization" error={errors.organization?.message}>
          {(control) => <Input {...control} {...form.register('organization')} maxLength={180} />}
        </FormField>
        <FormField label="Employment type" error={errors.employmentType?.message}>
          {(control) => (
            <NativeSelect
              {...control}
              ref={employmentType.ref}
              name={employmentType.name}
              value={employmentType.value}
              onChange={employmentType.onChange}
              onBlur={employmentType.onBlur}
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {EMPLOYMENT_TYPE_LABELS[type]}
                </option>
              ))}
            </NativeSelect>
          )}
        </FormField>
        <FormField label="Location (optional)" error={errors.location?.message}>
          {(control) => <Input {...control} {...form.register('location')} maxLength={160} />}
        </FormField>
        <FormField label="Start date" error={errors.startDate?.message}>
          {(control) => <Input {...control} {...form.register('startDate')} type="date" />}
        </FormField>
        <FormField label="End date" error={errors.endDate?.message} hint={current ? 'Not needed for a current role.' : undefined}>
          {(control) => <Input {...control} {...form.register('endDate')} type="date" readOnly={current} />}
        </FormField>
      </div>
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          {...form.register('current', { onChange: (event) => event.target.checked && form.setValue('endDate', '') })}
        />
        I currently work here
      </label>
      <FormField label="Description (optional)" error={errors.description?.message}>
        {(control) => <Textarea {...control} {...form.register('description')} rows={3} />}
      </FormField>
      <div className="grid gap-6 md:grid-cols-3">
        <FormField label="Responsibilities" error={errors.responsibilities?.message} hint="One per line.">
          {(control) => <Textarea {...control} {...form.register('responsibilities')} rows={5} />}
        </FormField>
        <FormField label="Achievements" error={errors.achievements?.message} hint="One per line.">
          {(control) => <Textarea {...control} {...form.register('achievements')} rows={5} />}
        </FormField>
        <FormField label="Technologies" error={errors.technologies?.message} hint="One per line.">
          {(control) => <Textarea {...control} {...form.register('technologies')} rows={5} />}
        </FormField>
      </div>
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <FormField label="Display order" error={errors.displayOrder?.message} hint="Lower numbers appear first.">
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
