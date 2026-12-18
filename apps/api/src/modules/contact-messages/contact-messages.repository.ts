import type { ContactMessageInput } from '@portfolio/validation';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface ContactMessageRepository {
  /** Stores a message; status (UNREAD) and timestamps come from database defaults. */
  create(input: ContactMessageInput): Promise<{ id: string }>;
}

export function createContactMessageRepository(prisma?: Pick<PrismaClient, 'contactMessage'>): ContactMessageRepository {
  const db = () => prisma ?? getPrisma();
  return {
    create: (input) =>
      db().contactMessage.create({
        data: { ...input, source: 'contact-form' },
        select: { id: true },
      }),
  };
}
