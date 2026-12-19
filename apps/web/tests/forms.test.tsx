import { contactMessageSchema } from '@portfolio/validation';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useZodForm } from '@/lib/forms/use-zod-form';

type Values = { fullName: string; email: string; subject: string; message: string };

/** Sample form built from the shared contact schema. */
function SampleForm({ onSubmit }: { onSubmit: (values: Values) => void }) {
  const form = useZodForm(contactMessageSchema, { defaultValues: { fullName: '', email: '', subject: '', message: '' } });
  const { errors } = form.formState;
  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FormField label="Name" error={errors.fullName?.message}>
        {(control) => <Input {...control} {...form.register('fullName')} />}
      </FormField>
      <FormField label="Email" error={errors.email?.message} hint="We reply to this address.">
        {(control) => <Input type="email" {...control} {...form.register('email')} />}
      </FormField>
      <FormField label="Subject" error={errors.subject?.message}>
        {(control) => <Input {...control} {...form.register('subject')} />}
      </FormField>
      <FormField label="Message" error={errors.message?.message}>
        {(control) => <Textarea {...control} {...form.register('message')} />}
      </FormField>
      <Button type="submit">Send</Button>
    </form>
  );
}

const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const describedText = (input: HTMLElement) =>
  (input.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent)
    .join(' | ');

describe('Zod-backed forms', () => {
  it('blocks invalid input with accessible messages and focuses the first invalid field', async () => {
    const onSubmit = vi.fn();
    render(<SampleForm onSubmit={onSubmit} />);
    fireEvent.change(field('Email'), { target: { value: 'not-an-email' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(field('Name').getAttribute('aria-invalid')).toBe('true'));
    expect(describedText(field('Name'))).toMatch(/name/i);
    expect(describedText(field('Email'))).toMatch(/^We reply to this address\. \| .*email/i);
    expect(field('Email').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(field('Name'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the schema output for valid input', async () => {
    const onSubmit = vi.fn();
    render(<SampleForm onSubmit={onSubmit} />);
    fireEvent.change(field('Name'), { target: { value: '  Jane Doe  ' } });
    fireEvent.change(field('Email'), { target: { value: 'jane@example.com' } });
    fireEvent.change(field('Subject'), { target: { value: 'Project enquiry' } });
    fireEvent.change(field('Message'), { target: { value: 'Hello, I would like to talk about a project.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0]).toEqual({
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      subject: 'Project enquiry',
      message: 'Hello, I would like to talk about a project.',
    });
    expect(field('Name').getAttribute('aria-invalid')).toBe('false');
  });

  it('validates a field when it loses focus and clears the error once fixed', async () => {
    render(<SampleForm onSubmit={vi.fn()} />);
    fireEvent.change(field('Email'), { target: { value: 'bad' } });
    fireEvent.blur(field('Email'));
    await waitFor(() => expect(field('Email').getAttribute('aria-invalid')).toBe('true'));
    fireEvent.change(field('Email'), { target: { value: 'jane@example.com' } });
    await waitFor(() => expect(field('Email').getAttribute('aria-invalid')).toBe('false'));
    expect(describedText(field('Email'))).toBe('We reply to this address.');
  });
});
