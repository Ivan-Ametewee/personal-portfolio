import { useController } from 'react-hook-form';
import { z } from 'zod';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { useZodForm } from '@/lib/forms/use-zod-form';
import { ACCOUNT_LABELS, type Account, TX_LABELS, type Transaction, type TxType } from '../../data/foresight';

const TYPES = Object.keys(TX_LABELS) as TxType[];
const needsCustomer = (type: TxType) => type === 'credit_sale' || type === 'repayment';

const schema = z
  .object({
    type: z.enum(TYPES as [TxType, ...TxType[]]),
    account: z.enum(['cash', 'momo']),
    amount: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount such as 150 or 75.50.')
      .refine((v) => Number(v) > 0 && Number(v) <= 100_000, 'Enter an amount between 0.01 and 100,000.'),
    description: z.string().trim().min(3, 'Describe the transaction in at least 3 characters.').max(80, 'Keep the description under 80 characters.'),
    customer: z.string().trim().max(60, 'Keep the customer name under 60 characters.'),
  })
  .superRefine((v, ctx) => {
    if (needsCustomer(v.type) && !v.customer)
      ctx.addIssue({ code: 'custom', path: ['customer'], message: 'Name the customer for credit and repayments.' });
  });

type Values = z.input<typeof schema>;
const EMPTY: Values = { type: 'sale', account: 'cash', amount: '', description: '', customer: '' };

export function RecordTransactionForm({ onRecord }: { onRecord: (tx: Omit<Transaction, 'id' | 'date'>) => void }) {
  const form = useZodForm(schema, { defaultValues: EMPTY });
  const { errors } = form.formState;
  const type = useController({ control: form.control, name: 'type' }).field;
  const account = useController({ control: form.control, name: 'account' }).field;
  const isCredit = type.value === 'credit_sale';

  const submit = form.handleSubmit((v) => {
    onRecord({
      type: v.type,
      account: v.type === 'credit_sale' ? null : (v.account as Account),
      amount: Number(v.amount),
      description: v.description,
      customer: needsCustomer(v.type) ? v.customer : null,
    });
    form.reset(EMPTY);
  });

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Type" error={errors.type?.message}>
          {(control) => (
            <NativeSelect {...control} ref={type.ref} name={type.name} value={type.value} onChange={type.onChange} onBlur={type.onBlur}>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {TX_LABELS[t]}
                </option>
              ))}
            </NativeSelect>
          )}
        </FormField>
        <FormField label="Paid through" error={errors.account?.message} hint={isCredit ? 'No money changes hands on a credit sale.' : undefined}>
          {(control) => (
            <NativeSelect
              {...control}
              ref={account.ref}
              name={account.name}
              value={account.value}
              onChange={account.onChange}
              onBlur={account.onBlur}
              disabled={isCredit}
            >
              {(Object.keys(ACCOUNT_LABELS) as Account[]).map((a) => (
                <option key={a} value={a}>
                  {ACCOUNT_LABELS[a]}
                </option>
              ))}
            </NativeSelect>
          )}
        </FormField>
        <FormField label="Amount (GHS)" error={errors.amount?.message}>
          {(control) => <Input {...control} {...form.register('amount')} inputMode="decimal" />}
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Description" error={errors.description?.message}>
          {(control) => <Input {...control} {...form.register('description')} maxLength={80} />}
        </FormField>
        {needsCustomer(type.value) && (
          <FormField label="Customer" error={errors.customer?.message}>
            {(control) => <Input {...control} {...form.register('customer')} maxLength={60} />}
          </FormField>
        )}
      </div>
      <Button type="submit">Record transaction</Button>
    </form>
  );
}
