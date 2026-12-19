import { useState } from 'react';
import { Link } from 'react-router';
import { FormField } from '@/components/forms/FormField';
import { ErrorState, describeError } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api/api-error';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { useAdminProfile, useUpdateProfile } from '../admin-profile.api';
import { type AdminProfile, PROFILE_FIELDS, profileFormSchema, toProfileFormValues } from '../profile-form.schema';

function ProfileForm({ profile }: { profile: AdminProfile }) {
  const form = useZodForm(profileFormSchema, { defaultValues: toProfileFormValues(profile) });
  const { errors, isSubmitting } = form.formState;
  const update = useUpdateProfile();
  const [saved, setSaved] = useState(false);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const submit = form.handleSubmit(async (values) => {
    setSaved(false);
    setSubmitError(null);
    try {
      const updated = await update.mutateAsync(values);
      form.reset(toProfileFormValues(updated));
      setSaved(true);
    } catch (error) {
      if (!applyApiFieldErrors(error, form.setError, PROFILE_FIELDS)) setSubmitError(error);
    }
  });

  const url = (name: 'githubUrl' | 'linkedinUrl' | 'websiteUrl', label: string) => (
    <FormField label={`${label} (optional)`} error={errors[name]?.message}>
      {(control) => <Input {...control} {...form.register(name)} type="url" inputMode="url" autoCapitalize="off" spellCheck={false} />}
    </FormField>
  );

  return (
    <form noValidate onSubmit={submit} className="space-y-8">
      {saved && (
        <p role="status" className="rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
          Saved the profile.{' '}
          <Link to="/about" className="font-medium underline underline-offset-4">
            View the About page
          </Link>
        </p>
      )}
      {submitError !== null && (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium">The profile was not saved.</p>
          <p className="mt-1 text-muted-foreground">{describeError(submitError)}</p>
        </div>
      )}
      <fieldset className="space-y-6">
        <legend className="text-lg font-semibold">Introduction</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField label="Full name" error={errors.fullName?.message}>
            {(control) => <Input {...control} {...form.register('fullName')} maxLength={160} autoComplete="name" />}
          </FormField>
          <FormField label="Location (optional)" error={errors.location?.message}>
            {(control) => <Input {...control} {...form.register('location')} maxLength={160} />}
          </FormField>
        </div>
        <FormField
          label="Headline"
          error={errors.headline?.message}
          hint="Separate roles with | to show them as a list, for example Software Developer | IT Infrastructure."
        >
          {(control) => <Input {...control} {...form.register('headline')} maxLength={240} />}
        </FormField>
        <FormField label="Biography (optional)" error={errors.biography?.message} hint="Leave a blank line between paragraphs.">
          {(control) => <Textarea {...control} {...form.register('biography')} rows={8} />}
        </FormField>
      </fieldset>
      <fieldset className="space-y-6">
        <legend className="text-lg font-semibold">Contact and links</legend>
        <p className="-mt-3 text-sm text-muted-foreground">These appear publicly on the site. Leave a field blank to hide it.</p>
        <FormField label="Public email (optional)" error={errors.email?.message}>
          {(control) => <Input {...control} {...form.register('email')} type="email" autoComplete="email" maxLength={320} />}
        </FormField>
        <div className="grid gap-6 sm:grid-cols-3">
          {url('githubUrl', 'GitHub URL')}
          {url('linkedinUrl', 'LinkedIn URL')}
          {url('websiteUrl', 'Website URL')}
        </div>
      </fieldset>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Save profile'}
      </Button>
    </form>
  );
}

export function ProfileEditorPage() {
  const profile = useAdminProfile();
  const missing = profile.error instanceof ApiError && profile.error.status === 404;

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold">Profile</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your name, introduction and public contact details.</p>
      <div className="mt-8">
        {profile.isPending && <LoadingState label="Loading profile…" />}
        {missing && <ErrorState title="No profile has been set up yet" error={profile.error} />}
        {profile.isError && !missing && (
          <ErrorState title="The profile could not be loaded" error={profile.error} onRetry={() => void profile.refetch()} />
        )}
        {profile.data && <ProfileForm profile={profile.data} />}
      </div>
    </div>
  );
}
