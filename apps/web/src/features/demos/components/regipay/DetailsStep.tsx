import { emailSchema } from '@portfolio/validation';
import { z } from 'zod';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/lib/forms/use-zod-form';
import type { Attendee } from '../../data/regipay';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter a name of at least 2 characters.').max(120, 'Name must be at most 120 characters.'),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{9,16}$/, 'Enter a phone number of 9 to 16 digits.'),
});

export function DetailsStep({ defaultValues, onNext }: { defaultValues: Attendee | null; onNext: (attendee: Attendee) => void }) {
  const form = useZodForm(schema, { defaultValues: defaultValues ?? { fullName: '', email: '', phone: '' } });
  const { errors } = form.formState;
  return (
    <form noValidate onSubmit={form.handleSubmit(onNext)} className="space-y-5">
      <p className="text-sm text-muted-foreground">Use made-up details. Nothing you enter leaves this page.</p>
      <FormField label="Full name" error={errors.fullName?.message}>
        {(control) => <Input {...control} {...form.register('fullName')} autoComplete="off" />}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Email" error={errors.email?.message}>
          {(control) => <Input {...control} {...form.register('email')} type="email" autoComplete="off" />}
        </FormField>
        <FormField label="Phone" error={errors.phone?.message}>
          {(control) => <Input {...control} {...form.register('phone')} type="tel" inputMode="tel" autoComplete="off" />}
        </FormField>
      </div>
      <Button type="submit">Continue to tickets</Button>
    </form>
  );
}
