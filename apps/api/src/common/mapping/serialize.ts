/**
 * Response mapping conventions
 * ----------------------------
 * Controllers never return Prisma records directly. Each module defines a
 * `<module>.mapper.ts` exporting `Mapper` functions that build an explicit DTO,
 * listing every public field. Fields not listed (admin flags, internal IDs,
 * audit data) are therefore omitted by construction.
 *
 * Dates are serialized with the helpers below:
 *   - PostgreSQL DATE        -> 'YYYY-MM-DD' (no timezone shift)
 *   - PostgreSQL TIMESTAMPTZ -> ISO 8601 UTC string
 */

/** Converts a persistence record into a response DTO. */
export type Mapper<TRecord, TDto> = (record: TRecord) => TDto;

/**
 * Serializes a DATE column. Prisma returns DATE values as midnight UTC, so the
 * UTC calendar date is the stored date regardless of server timezone.
 */
export function toDateOnly(value: Date): string;
export function toDateOnly(value: Date | null): string | null;
export function toDateOnly(value: Date | null): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

/** Serializes a TIMESTAMPTZ column as an ISO 8601 UTC string. */
export function toIsoTimestamp(value: Date): string;
export function toIsoTimestamp(value: Date | null): string | null;
export function toIsoTimestamp(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

/** Narrows a JSONB column holding an ordered string array; ignores non-string entries. */
export function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

/** Parses a validated `YYYY-MM-DD` string into the midnight-UTC Date Prisma expects for DATE columns. */
export function fromDateOnly(value: string): Date;
export function fromDateOnly(value: string | null): Date | null;
export function fromDateOnly(value: string | null): Date | null {
  return value === null ? null : new Date(`${value}T00:00:00.000Z`);
}
