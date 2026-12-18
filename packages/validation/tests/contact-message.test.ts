import { describe, expect, it } from 'vitest';
import { contactMessageSchema } from '../src/index.js';

const valid = { fullName: 'Jane Doe', email: 'jane@example.com', subject: 'Project enquiry', message: 'Hello there.' };
const fieldsOf = (input: unknown) => {
  const r = contactMessageSchema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => i.path.join('.') || i.code);
};

describe('contactMessageSchema', () => {
  it('accepts and trims a valid submission', () => {
    expect(contactMessageSchema.parse({ ...valid, fullName: '  Jane Doe  ', message: '\n Hello there. \n' })).toEqual(valid);
  });

  it.each(['fullName', 'email', 'subject', 'message'])('requires %s', (field) => {
    const { [field as keyof typeof valid]: _omit, ...rest } = valid;
    expect(fieldsOf(rest)).toContain(field);
  });

  it('rejects an invalid email', () => {
    expect(fieldsOf({ ...valid, email: 'not-an-email' })).toEqual(['email']);
  });

  it.each(['fullName', 'subject', 'message'])('rejects whitespace-only %s', (field) => {
    expect(fieldsOf({ ...valid, [field]: '   \t ' })).toEqual([field]);
  });

  it.each([
    ['fullName', 161],
    ['subject', 201],
    ['message', 5001],
  ])('bounds %s length', (field, length) => {
    expect(fieldsOf({ ...valid, [field]: 'x'.repeat(length as number) })).toEqual([field]);
  });

  it('rejects server-controlled fields such as status', () => {
    expect(fieldsOf({ ...valid, status: 'READ' })).toEqual(['unrecognized_keys']);
  });
});
