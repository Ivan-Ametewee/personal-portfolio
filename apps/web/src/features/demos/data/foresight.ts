/** Synthetic ForeSight fixtures and a scripted analyst. The business and every figure are made up. */

export type TxType = 'sale' | 'credit_sale' | 'repayment' | 'expense' | 'stock' | 'withdrawal';
export type Account = 'cash' | 'momo';
export type Transaction = {
  id: string;
  date: string;
  type: TxType;
  account: Account | null;
  amount: number;
  description: string;
  customer: string | null;
};

export const BUSINESS_NAME = 'Ama’s Provisions (sample shop)';
export const OPENING = { cash: 500, momo: 300 } as const;
export const PERIOD_DAYS = 7;

export const TX_LABELS: Record<TxType, string> = {
  sale: 'Sale',
  credit_sale: 'Sale on credit',
  repayment: 'Customer repayment',
  expense: 'Expense',
  stock: 'Stock purchase',
  withdrawal: 'Owner withdrawal',
};
export const ACCOUNT_LABELS: Record<Account, string> = { cash: 'Cash', momo: 'Mobile Money' };

export const SEED_LEDGER: Transaction[] = [
  {
    id: 'T-01',
    date: '2027-03-08',
    type: 'sale',
    account: 'cash',
    amount: 650,
    description: 'Rice and cooking oil, walk-in customers',
    customer: null,
  },
  { id: 'T-02', date: '2027-03-08', type: 'sale', account: 'momo', amount: 420, description: 'Provisions paid by Mobile Money', customer: null },
  {
    id: 'T-03',
    date: '2027-03-09',
    type: 'credit_sale',
    account: null,
    amount: 380,
    description: 'Weekly supplies on credit',
    customer: 'Kofi’s Chop Bar',
  },
  { id: 'T-04', date: '2027-03-10', type: 'stock', account: 'cash', amount: 900, description: 'Restock from wholesaler', customer: null },
  { id: 'T-05', date: '2027-03-10', type: 'expense', account: 'momo', amount: 120, description: 'Shop electricity', customer: null },
  {
    id: 'T-06',
    date: '2027-03-11',
    type: 'credit_sale',
    account: null,
    amount: 250,
    description: 'Soft drinks for an event, on credit',
    customer: 'Auntie Efe',
  },
  { id: 'T-07', date: '2027-03-12', type: 'sale', account: 'cash', amount: 700, description: 'Weekend shoppers', customer: null },
  {
    id: 'T-08',
    date: '2027-03-13',
    type: 'repayment',
    account: 'cash',
    amount: 100,
    description: 'Part payment on credit',
    customer: 'Kofi’s Chop Bar',
  },
  {
    id: 'T-09',
    date: '2027-03-13',
    type: 'withdrawal',
    account: 'momo',
    amount: 200,
    description: 'School fees, taken from the business',
    customer: null,
  },
  { id: 'T-10', date: '2027-03-14', type: 'expense', account: 'cash', amount: 80, description: 'Transport to the market', customer: null },
];

const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const cedis = (amount: number) => `GHS ${money.format(amount)}`;

const sum = (txs: Transaction[]) => txs.reduce((total, tx) => total + tx.amount, 0);
const ids = (txs: Transaction[]) => txs.map((tx) => tx.id);
const ofType = (ledger: Transaction[], ...types: TxType[]) => ledger.filter((tx) => types.includes(tx.type));

/** Money in and out of an account: sales and repayments add, spending and withdrawals subtract. */
const signed = (tx: Transaction) => (tx.type === 'sale' || tx.type === 'repayment' ? tx.amount : tx.type === 'credit_sale' ? 0 : -tx.amount);

export function summarize(ledger: Transaction[]) {
  const balance = (account: Account) =>
    OPENING[account] + sum(ledger.filter((tx) => tx.account === account).map((tx) => ({ ...tx, amount: signed(tx) })));
  const receivables = new Map<string, number>();
  for (const tx of ledger) {
    if (!tx.customer) continue;
    const change = tx.type === 'credit_sale' ? tx.amount : tx.type === 'repayment' ? -tx.amount : 0;
    receivables.set(tx.customer, (receivables.get(tx.customer) ?? 0) + change);
  }
  return {
    cash: balance('cash'),
    momo: balance('momo'),
    opening: OPENING.cash + OPENING.momo,
    sales: sum(ofType(ledger, 'sale', 'credit_sale')),
    receivables: [...receivables].filter(([, owed]) => owed > 0).map(([customer, owed]) => ({ customer, owed })),
  };
}

export type Fact = { text: string; refs: string[] };
export type Answer = { headline: string; facts: Fact[]; estimates: { text: string; basis: string }[]; limits: string | null };
export type QuestionId = 'short-of-cash' | 'who-owes' | 'biggest-spend' | 'next-week';

export function questions(ledger: Transaction[]): { id: QuestionId; text: string }[] {
  return [
    { id: 'short-of-cash', text: `I sold ${cedis(summarize(ledger).sales)} this week. Why am I still short of cash?` },
    { id: 'who-owes', text: 'Which customers owe me money?' },
    { id: 'biggest-spend', text: 'What did I spend the most on?' },
    { id: 'next-week', text: 'How much money might I have at the end of next week?' },
  ];
}

/** Answers built only from the ledger shown, so every figure can be traced to its records. */
export function answer(id: QuestionId, ledger: Transaction[]): Answer {
  const s = summarize(ledger);
  const credit = ofType(ledger, 'credit_sale');
  const repaid = ofType(ledger, 'repayment');
  const stock = ofType(ledger, 'stock');
  const expenses = ofType(ledger, 'expense');
  const withdrawals = ofType(ledger, 'withdrawal');
  const owed = s.receivables.reduce((t, r) => t + r.owed, 0);

  switch (id) {
    case 'short-of-cash':
      return {
        headline: `Sales of ${cedis(s.sales)} did not all arrive as money, and ${cedis(sum(stock) + sum(expenses) + sum(withdrawals))} went out. You hold ${cedis(s.cash + s.momo)} now, up from ${cedis(s.opening)}.`,
        facts: [
          {
            text: `${cedis(sum(credit))} of sales were on credit, and customers have repaid ${cedis(sum(repaid))}, so ${cedis(owed)} is still owed to you.`,
            refs: ids([...credit, ...repaid]),
          },
          { text: `Restocking cost ${cedis(sum(stock))}.`, refs: ids(stock) },
          { text: `Running costs came to ${cedis(sum(expenses))}.`, refs: ids(expenses) },
          {
            text: `${cedis(sum(withdrawals))} was taken out for personal use. That is money leaving the business, not a business expense.`,
            refs: ids(withdrawals),
          },
        ].filter((fact) => fact.refs.length > 0),
        estimates: [],
        limits: null,
      };
    case 'who-owes':
      return {
        headline: s.receivables.length
          ? `${s.receivables.length} customer${s.receivables.length === 1 ? ' owes' : 's owe'} you ${cedis(owed)} in total.`
          : 'No customer owes you money.',
        facts: s.receivables.map((r) => ({
          text: `${r.customer} owes ${cedis(r.owed)}.`,
          refs: ids(ledger.filter((tx) => tx.customer === r.customer)),
        })),
        estimates: [],
        limits: 'Only credit recorded in the ledger is counted.',
      };
    case 'biggest-spend': {
      const spending = [...stock, ...expenses].sort((a, b) => b.amount - a.amount);
      const top = spending[0];
      return {
        headline: top ? `Your biggest outgoing was ${top.description.toLowerCase()}: ${cedis(top.amount)}.` : 'No spending is recorded.',
        facts: spending.slice(0, 3).map((tx) => ({ text: `${TX_LABELS[tx.type]}: ${tx.description}, ${cedis(tx.amount)}.`, refs: [tx.id] })),
        estimates: [],
        limits: withdrawals.length ? 'Owner withdrawals are left out because they are not business spending.' : null,
      };
    }
    case 'next-week': {
      const net = s.cash + s.momo - s.opening;
      return {
        headline: `If next week matches this one, you might have about ${cedis(s.cash + s.momo + net)}.`,
        facts: [
          { text: `This week your cash and Mobile Money together changed by ${cedis(net)}.`, refs: ids(ledger.filter((tx) => tx.account !== null)) },
        ],
        estimates: [
          {
            text: `About ${cedis(s.cash + s.momo + net)} at the end of next week.`,
            basis:
              'Assumes sales, spending and withdrawals repeat exactly. Restocking and repayments vary from week to week, so treat this as a rough guide.',
          },
        ],
        limits: 'One week of records is not enough for a reliable forecast.',
      };
    }
  }
}
