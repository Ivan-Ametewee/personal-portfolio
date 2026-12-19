import { describe, expect, it } from 'vitest';
import { formatDateRange, formatMonthYear } from '@/lib/formatters';

describe('date formatting', () => {
  it('formats date-only values as month and year without time zone drift', () => {
    expect(formatMonthYear('2025-11-01')).toBe('Nov 2025');
    expect(formatMonthYear('2024-01-31')).toBe('Jan 2024');
    expect(formatMonthYear('2024-12-01')).toBe('Dec 2024');
  });

  it('formats ranges consistently', () => {
    expect(formatDateRange('2025-11-01', null, true)).toBe('Nov 2025 – Present');
    expect(formatDateRange('2024-09-01', '2024-11-30')).toBe('Sep 2024 – Nov 2024');
    expect(formatDateRange('2022-03-01', '2022-03-31')).toBe('Mar 2022');
    expect(formatDateRange(null, '2020-06-30')).toBe('Jun 2020');
    expect(formatDateRange(null, null)).toBe('');
  });
});
