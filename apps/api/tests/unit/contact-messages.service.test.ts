import { describe, expect, it, vi } from 'vitest';
import { createContactMessageRepository } from '../../src/modules/contact-messages/contact-messages.repository.js';
import { createContactMessageService } from '../../src/modules/contact-messages/contact-messages.service.js';

const input = { fullName: 'Jane', email: 'jane@example.com', subject: 'Hi', message: 'Hello' };

describe('contact message repository', () => {
  it('stores the message and returns only its ID, leaving status to the database default', async () => {
    const create = vi.fn().mockResolvedValue({ id: 'm-1' });
    const result = await createContactMessageRepository({ contactMessage: { create } } as never).create(input);
    expect(result).toEqual({ id: 'm-1' });
    expect(create).toHaveBeenCalledWith({ data: { ...input, source: 'contact-form' }, select: { id: true } });
    expect(create.mock.calls[0]![0].data).not.toHaveProperty('status');
  });
});

describe('contact message service', () => {
  it('returns a receipt without exposing stored fields', async () => {
    const receipt = await createContactMessageService({ create: async () => ({ id: 'm-1' }) }).submit(input);
    expect(receipt).toEqual({ id: 'm-1', status: 'RECEIVED', message: 'Your message has been received.' });
  });

  it('hides database failures behind DATABASE_ERROR', async () => {
    const service = createContactMessageService({
      create: async () => {
        throw new Error('insert into contact_messages failed');
      },
    });
    await expect(service.submit(input)).rejects.toMatchObject({ code: 'DATABASE_ERROR', message: 'A database error occurred.' });
  });
});
