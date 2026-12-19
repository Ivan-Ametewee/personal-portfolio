// en-US keeps three-letter months everywhere (en-GB now writes 'Sept').
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** '2025-11-01' -> 'Nov 2025'. Date-only values are read as UTC so no time zone shifts the month. */
export function formatMonthYear(dateOnly: string): string {
  const [year, month] = dateOnly.split('-').map(Number);
  if (!year || !month) return dateOnly;
  return monthYear.format(new Date(Date.UTC(year, month - 1, 1)));
}

/** 'Nov 2025 – Present', 'Sep 2024 – Nov 2024', or a single month when start and end coincide. */
export function formatDateRange(start: string | null, end: string | null, current = false): string {
  const from = start ? formatMonthYear(start) : null;
  const to = current ? 'Present' : end ? formatMonthYear(end) : null;
  if (from && to) return from === to ? from : `${from} – ${to}`;
  return from ?? to ?? '';
}
