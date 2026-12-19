import { CONTACT_MESSAGE_LIMITS, type ContactMessageInput, contactMessageSchema } from '@portfolio/validation';
import { CircleCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { FormField } from '@/components/forms/FormField';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { ApiError } from '@/lib/api/api-error';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { useSubmitContactMessage } from '../contact.api';

const FIELDS = ['fullName', 'email', 'subject', 'message'] as const;
const EMPTY: ContactMessageInput = { fullName: '', email: '', subject: '', message: '' };

function submitErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 429) return 'Too many messages have been sent from your connection. Please try again later.';
  return describeError(error);
}

export function ContactForm() {
  const form = useZodForm(contactMessageSchema, { defaultValues: EMPTY });
  const submit = useSubmitContactMessage();
  const confirmationRef = useRef<HTMLDivElement>(null);
  const online = useOnlineStatus();
  const { errors } = form.formState;

  useEffect(() => {
    if (submit.isSuccess) confirmationRef.current?.focus();
  }, [submit.isSuccess]);

  const onSubmit = form.handleSubmit(async (values) => {
    // The button is disabled while sending; this also stops a second Enter press.
    if (submit.isPending || !online) return;
    try {
      await submit.mutateAsync(values);
    } catch (error) {
      applyApiFieldErrors(error, form.setError, FIELDS);
    }
  });

  if (submit.isSuccess) {
    return (
      <div ref={confirmationRef} tabIndex={-1} role="status" className="rounded-lg border bg-secondary p-6 focus:outline-none sm:p-8">
        <CircleCheck aria-hidden="true" className="size-6 text-primary" />
        <h2 className="mt-3 text-xl font-semibold">Message sent</h2>
        <p className="mt-2 text-muted-foreground">Thank you for getting in touch. I will reply to the email address you provided.</p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            form.reset(EMPTY);
            submit.reset();
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  const fieldErrorsFromApi = submit.isError && FIELDS.some((field) => errors[field]?.type === 'server');

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby="contact-form-heading" className="space-y-6">
      <h2 id="contact-form-heading" className="text-2xl font-semibold">
        Send a message
      </h2>
      {submit.isError && !fieldErrorsFromApi && (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium">Your message was not sent.</p>
          <p className="mt-1 text-muted-foreground">{submitErrorMessage(submit.error)}</p>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Name" error={errors.fullName?.message}>
          {(control) => (
            <Input {...control} {...form.register('fullName')} autoComplete="name" enterKeyHint="next" maxLength={CONTACT_MESSAGE_LIMITS.fullName} />
          )}
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register('email')}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="next"
            />
          )}
        </FormField>
      </div>
      <FormField label="Subject" error={errors.subject?.message}>
        {(control) => (
          <Input
            {...control}
            {...form.register('subject')}
            autoCapitalize="sentences"
            enterKeyHint="next"
            maxLength={CONTACT_MESSAGE_LIMITS.subject}
          />
        )}
      </FormField>
      <FormField label="Message" error={errors.message?.message} hint="Up to 5,000 characters.">
        {(control) => (
          <Textarea
            {...control}
            {...form.register('message')}
            rows={7}
            autoCapitalize="sentences"
            maxLength={CONTACT_MESSAGE_LIMITS.message}
            className="min-h-40"
          />
        )}
      </FormField>
      {!online && (
        <p id="contact-offline" className="rounded-md border bg-muted p-3 text-sm">
          You are offline. Reconnect to send your message. Nothing is saved or sent while you are offline.
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={submit.isPending || !online}
        aria-describedby={online ? undefined : 'contact-offline'}
        className="w-full sm:w-auto"
      >
        {submit.isPending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  );
}
