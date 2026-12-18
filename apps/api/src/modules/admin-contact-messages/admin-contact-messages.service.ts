import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound } from '../../common/errors/prisma-errors.js';
import { toIsoTimestamp } from '../../common/mapping/serialize.js';
import { decodeCursor, toPage } from '../../common/pagination/cursor.js';
import type { Collection } from '../../common/responses/api-response.js';
import type { ContactMessage, ContactMessageStatus } from '../../generated/prisma/client.js';
import type { AdminContactMessageRepository } from './admin-contact-messages.repository.js';
import { contactMessageCursorSchema, type ListContactMessagesQuery } from './admin-contact-messages.schema.js';

export const MESSAGE_NOT_FOUND_MESSAGE = 'Contact message not found.';

export interface AdminContactMessageDto {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  source: string | null;
  createdAt: string;
  updatedAt: string;
}

const toDto = (m: ContactMessage): AdminContactMessageDto => ({
  id: m.id,
  fullName: m.fullName,
  email: m.email,
  subject: m.subject,
  message: m.message,
  status: m.status,
  source: m.source,
  createdAt: toIsoTimestamp(m.createdAt),
  updatedAt: toIsoTimestamp(m.updatedAt),
});

async function orNotFound<T>(op: () => Promise<T>): Promise<T> {
  try {
    return await op();
  } catch (err) {
    if (isRecordNotFound(err)) throw AppError.notFound(MESSAGE_NOT_FOUND_MESSAGE);
    throw err;
  }
}

export interface AdminContactMessageService {
  list(query: ListContactMessagesQuery): Promise<Required<Collection<AdminContactMessageDto>>>;
  getById(id: string): Promise<AdminContactMessageDto>;
  updateStatus(id: string, status: ContactMessageStatus): Promise<AdminContactMessageDto>;
  delete(id: string): Promise<void>;
}

export function createAdminContactMessageService(repository: AdminContactMessageRepository): AdminContactMessageService {
  return {
    async list({ limit, cursor, status }) {
      const after = cursor ? decodeCursor(cursor, contactMessageCursorSchema).id : undefined;
      const rows = await withDatabaseErrors(() => repository.findMany(status, limit, after));
      const page = toPage(rows, limit, (m) => ({ id: m.id }));
      return { ...page, items: page.items.map(toDto) };
    },

    async getById(id) {
      const message = await withDatabaseErrors(() => repository.findById(id));
      if (!message) throw AppError.notFound(MESSAGE_NOT_FOUND_MESSAGE);
      return toDto(message);
    },

    async updateStatus(id, status) {
      return toDto(await withDatabaseErrors(() => orNotFound(() => repository.updateStatus(id, status))));
    },

    async delete(id) {
      await withDatabaseErrors(() => orNotFound(() => repository.delete(id)));
    },
  };
}
