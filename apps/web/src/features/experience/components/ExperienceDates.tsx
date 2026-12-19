import { formatMonthYear } from '@/lib/formatters';
import type { Experience } from '../experience.types';

/** 'Nov 2025 – Present' with machine-readable <time> elements. */
export function ExperienceDates({ experience }: { experience: Pick<Experience, 'startDate' | 'endDate' | 'current'> }) {
  const { startDate, endDate, current } = experience;
  return (
    <p className="text-sm text-muted-foreground tabular-nums">
      <time dateTime={startDate}>{formatMonthYear(startDate)}</time>
      {' – '}
      {current || !endDate ? 'Present' : <time dateTime={endDate}>{formatMonthYear(endDate)}</time>}
    </p>
  );
}
