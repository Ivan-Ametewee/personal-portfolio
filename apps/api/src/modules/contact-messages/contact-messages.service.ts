import type { ContactMessageInput } from '@portfolio/validation';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import type { ContactMessageRepository } from './contact-messages.repository.js';

/** Receipt returned to the visitor; deliberately excludes the stored status and content. */
export interface ContactMessageReceiptDto {
  id: string;
  status: 'RECEIVED';
  message: string;
}

export interface ContactMessageService {
  submit(input: ContactMessageInput): Promise<ContactMessageReceiptDto>;
}

export function createContactMessageService(repository: ContactMessageRepository): ContactMessageService {
  return {
    async submit(input) {
      const { id } = await withDatabaseErrors(() => repository.create(input));
      return { id, status: 'RECEIVED', message: 'Your message has been received.' };
    },
  };
}
