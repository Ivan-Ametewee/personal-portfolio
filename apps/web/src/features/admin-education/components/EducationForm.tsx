import { useState } from 'react';
import { FormField } from '@/components/forms/FormField';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { type EducationFormValues, educationFormSchema } from '../education-form.schema';

const FIELDS = Object.keys(educationFormSchema.shape) as (keyof EducationFormValues)[];

type Props = {
  defaultValues: EducationFormValues;
  submitLabel: string;
  /** Saves the values; throw the ApiError on failure so it can be shown on the form. */
  onSubmit: (values: EducationFormValues) => Promise<void>;
  onCancel: () => void;
};

export function EducationForm({ defaultValues, submitLabel, onSubmit, onCancel }: Props) {
  const form = useZodForm(educationFormSchema, { defaultValues });
  const { errors, isSubmitting } = form.formState;
  const [submitError, setSubmitError] = useState<unknown>(null);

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
        <FormField label="Qualification" error={errors.qualification?.message}>
          {(control) => <Input {...control} {...form.register('qualification')} maxLength={180} />}
        </FormField>
        <FormField label="Institution" error={errors.institution?.message}>
          {(control) => <Input {...control} {...form.register('institution')} maxLength={180} />}
        </FormField>
        <FormField label="Specialization (optional)" error={errors.specialization?.message}>
          {(control) => <Input {...control} {...form.register('specialization')} maxLength={180} />}
        </FormField>
        <FormField label="Grade (optional)" error={errors.grade?.message}>
          {(control) => <Input {...control} {...form.register('grade')} maxLength={120} />}
        </FormField>
        <FormField label="Start date (optional)" error={errors.startDate?.message}>
          {(control) => <Input {...control} {...form.register('startDate')} type="date" />}
        </FormField>
        <FormField label="End date (optional)" error={errors.endDate?.message}>
          {(control) => <Input {...control} {...form.register('endDate')} type="date" />}
        </FormField>
      </div>
      <FormField label="Description (optional)" error={errors.description?.message}>
        {(control) => <Textarea {...control} {...form.register('description')} rows={3} />}
      </FormField>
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
