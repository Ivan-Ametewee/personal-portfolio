export const MESSAGE_STATUSES = ['UNREAD', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM'] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  UNREAD: 'Unread',
  READ: 'Read',
  REPLIED: 'Replied',
  ARCHIVED: 'Archived',
  SPAM: 'Spam',
};

/** GET /admin/contact-messages item and detail. */
export type ContactMessage = {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  source: string | null;
  createdAt: string;
  updatedAt: string;
};

export const isMessageStatus = (value: string | null): value is MessageStatus =>
  value !== null && (MESSAGE_STATUSES as readonly string[]).includes(value);
