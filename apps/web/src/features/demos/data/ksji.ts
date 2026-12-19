/** Synthetic KSJI Connect fixtures. Members and numbers are fictional (000 numbers never reach a real phone). */

export type Member = { id: string; fullName: string; phone: string; birthday: string; lastPayment: { amount: number; date: string } | null };
export type MessageKind = 'birthday' | 'payment';

/** The simulated "today" used by the scheduled check, so the demo behaves the same every day. */
export const DEMO_TODAY = '2027-03-14';

export const MEMBERS: Member[] = [
  { id: 'm1', fullName: 'Abena Mensimah', phone: '+233 20 000 0101', birthday: '03-14', lastPayment: { amount: 50, date: '2027-03-10' } },
  { id: 'm2', fullName: 'Yaw Sampleton', phone: '+233 20 000 0102', birthday: '07-22', lastPayment: { amount: 100, date: '2027-03-12' } },
  { id: 'm3', fullName: 'Esi Demoah', phone: '+233 20 000 0103', birthday: '03-14', lastPayment: null },
  { id: 'm4', fullName: 'Kojo Fictional', phone: '+233 20 000 0104', birthday: '11-05', lastPayment: { amount: 20, date: '2027-02-28' } },
  { id: 'm5', fullName: 'Akosua Placeholder', phone: '+233 20 000 0105', birthday: '01-30', lastPayment: null },
];

export const TEMPLATES: Record<MessageKind, { label: string; text: string }> = {
  birthday: {
    label: 'Birthday greeting',
    text: 'Happy birthday, {firstName}! Everyone at KSJI wishes you a joyful year ahead. God bless you.',
  },
  payment: {
    label: 'Payment appreciation',
    text: 'Dear {firstName}, thank you for your payment of GHS {amount} received on {date}. We appreciate your support.',
  },
};

export const SMS_SEGMENT_LENGTH = 160;

const longDate = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const formatDay = (isoDate: string) => longDate.format(new Date(`${isoDate}T00:00:00Z`));
export const formatBirthday = (monthDay: string) => formatDay(`2000-${monthDay}`);

/** Fills a template with the member's details; null when the message does not apply. */
export function renderMessage(kind: MessageKind, member: Member): string | null {
  if (kind === 'payment' && !member.lastPayment) return null;
  return TEMPLATES[kind].text
    .replace('{firstName}', member.fullName.split(' ')[0]!)
    .replace('{amount}', member.lastPayment ? member.lastPayment.amount.toFixed(2) : '')
    .replace('{date}', member.lastPayment ? formatDay(member.lastPayment.date) : '');
}

export const hasBirthdayOn = (member: Member, isoDate: string) => member.birthday === isoDate.slice(5);
