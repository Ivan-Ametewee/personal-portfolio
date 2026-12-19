/** Synthetic RegiPay fixtures. Events, people and references are made up. */

export type TicketType = { id: string; name: string; price: number };
export type DemoEvent = { id: string; name: string; date: string; venue: string; tickets: TicketType[] };
export type Attendee = { fullName: string; email: string; phone: string };
export type Registration = Attendee & { reference: string; eventName: string; ticketName: string; quantity: number; amount: number };

export const EVENTS: DemoEvent[] = [
  {
    id: 'tech-summit',
    name: 'Accra Tech Summit (sample)',
    date: '2027-03-12',
    venue: 'Sample Conference Centre',
    tickets: [
      { id: 'student', name: 'Student', price: 30 },
      { id: 'regular', name: 'Regular', price: 80 },
      { id: 'vip', name: 'VIP', price: 200 },
    ],
  },
  {
    id: 'dev-workshop',
    name: 'Developer Workshop (sample)',
    date: '2027-04-02',
    venue: 'Sample Innovation Hub',
    tickets: [
      { id: 'standard', name: 'Standard', price: 50 },
      { id: 'team', name: 'Team of three', price: 120 },
    ],
  },
];

export const MAX_QUANTITY = 5;

export const SEED_REGISTRATIONS: Registration[] = [
  {
    reference: 'RGP-1001',
    fullName: 'Kwame Sample',
    email: 'kwame@example.com',
    phone: '020 000 0001',
    eventName: EVENTS[0]!.name,
    ticketName: 'Regular',
    quantity: 1,
    amount: 80,
  },
  {
    reference: 'RGP-1002',
    fullName: 'Efua Example',
    email: 'efua@example.com',
    phone: '020 000 0002',
    eventName: EVENTS[1]!.name,
    ticketName: 'Standard',
    quantity: 2,
    amount: 100,
  },
];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'GHS' });
export const formatCedis = (amount: number) => money.format(amount);

const eventDate = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatEventDate = (date: string) => eventDate.format(new Date(`${date}T00:00:00Z`));
