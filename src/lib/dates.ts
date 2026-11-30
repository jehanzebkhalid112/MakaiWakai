/**
 * Business-facing dates are shown in Pakistan Standard Time (UTC+5).
 * SQLite keeps UTC timestamps (`strftime(..., 'now')`), so timezone-less
 * values coming from the database must be read as UTC, then converted.
 */
export const BUSINESS_TIMEZONE = 'Asia/Karachi';
const TIMEZONE_LABEL = 'PKT';

type DateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: BUSINESS_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: BUSINESS_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const PARTS_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: BUSINESS_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const pad = (value: number) => String(value).padStart(2, '0');
const hasTimezone = (value: string) => /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);

function partsOf(date: Date): DateParts {
  const parts = PARTS_FORMATTER.formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour') % 24,
    minute: value('minute'),
    second: value('second'),
  };
}

/** Read a stored UTC timestamp (including SQLite's `YYYY-MM-DD HH:mm:ss`) as a Date. */
export function parseStoredDate(value: string | null | undefined): Date | undefined {
  if (!value?.trim()) return undefined;
  const trimmed = value.trim();
  const hasTime = /\d{2}:\d{2}/.test(trimmed);
  const normalized = hasTimezone(trimmed)
    ? trimmed
    : `${trimmed.replace(' ', 'T')}${hasTime ? '' : 'T00:00:00'}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** e.g. "30 Nov 2026, 14:38:26 PKT" */
export function formatDateTime(value: string | null | undefined): string {
  const date = parseStoredDate(value);
  return date ? `${DATE_TIME_FORMATTER.format(date)} ${TIMEZONE_LABEL}` : '—';
}

/** e.g. "30 Nov 2026" */
export function formatDate(value: string | null | undefined): string {
  const date = parseStoredDate(value);
  return date ? DATE_FORMATTER.format(date) : '—';
}

/** UTC value -> PKT `YYYY-MM-DD HH:mm:ss`, for Supabase text timestamp columns. */
export function toBusinessTimestamp(value: string | null | undefined): string {
  const date = parseStoredDate(value);
  if (!date) return '';
  const { year, month, day, hour, minute, second } = partsOf(date);
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)} ${pad(hour)}:${pad(minute)}:${pad(second)}`;
}

/** Current business date as `YYYY-MM-DD` for local-day reports. */
export function businessDateKey(date: Date = new Date()): string {
  const { year, month, day } = partsOf(date);
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`;
}

/** Current business month as `YYYY-MM` for local-month reports. */
export function businessMonthKey(date: Date = new Date()): string {
  const { year, month } = partsOf(date);
  return `${String(year).padStart(4, '0')}-${pad(month)}`;
}

/** Convert a PKT `datetime-local` value into a UTC ISO string for storage. */
export function toUtcDate(localInput: string | null | undefined): string | undefined {
  if (!localInput?.trim()) return undefined;
  const trimmed = localInput.trim();

  // Already an ISO instant (e.g. sent back by the admin form) — keep it as-is.
  if (hasTimezone(trimmed)) {
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
  }

  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(trimmed);
  if (!match) return undefined;

  const [, year, month, day, hour = '00', minute = '00', second = '00'] = match;
  const target = {
    year: Number(year),
    month: Number(month),
    day: Number(day),
    hour: Number(hour),
    minute: Number(minute),
    second: Number(second),
  };
  if (
    target.month < 1 || target.month > 12 ||
    target.day < 1 || target.day > 31 ||
    target.hour > 23 || target.minute > 59 || target.second > 59
  ) return undefined;

  const guess = new Date(Date.UTC(target.year, target.month - 1, target.day, target.hour, target.minute, target.second));
  const guessParts = partsOf(guess);
  const offset = Date.UTC(guessParts.year, guessParts.month - 1, guessParts.day, guessParts.hour, guessParts.minute, guessParts.second) - guess.getTime();
  const utc = new Date(guess.getTime() - offset);
  const actual = partsOf(utc);

  // Reject impossible dates such as 30 February.
  if (
    actual.year !== target.year || actual.month !== target.month || actual.day !== target.day ||
    actual.hour !== target.hour || actual.minute !== target.minute
  ) return undefined;

  return utc.toISOString();
}

/** Convert a stored UTC date back into a PKT `datetime-local` input value. */
export function fromUtcDate(value: string | null | undefined): string {
  const date = parseStoredDate(value);
  if (!date) return '';
  const { year, month, day, hour, minute } = partsOf(date);
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
}
