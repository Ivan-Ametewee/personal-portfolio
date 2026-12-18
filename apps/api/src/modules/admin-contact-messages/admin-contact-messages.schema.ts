import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/cursor.js';
import { ContactMessageStatus } from '../../generated/prisma/enums.js';

export const listContactMessagesQuerySchema = paginationQuerySchema
  .extend({ status: z.enum(ContactMessageStatus).optional() })
  .strict();

export const updateContactMessageSchema = z.strictObject({ status: z.enum(ContactMessageStatus) });

/** Cursor is the last message's ID; the database resolves its exact position. */
export const contactMessageCursorSchema = z.object({ id: z.uuid() });

export type ListContactMessagesQuery = z.infer<typeof listContactMessagesQuerySchema>;
export type UpdateContactMessageInput = z.infer<typeof updateContactMessageSchema>;
