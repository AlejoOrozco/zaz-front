/**
 * Time helpers for America/Bogota (UTC−5, no DST).
 * Never use Date local getters as Colombia wall time.
 */

import {
  BOOKING_HORIZON_DAYS,
  BOOKING_TIMEZONE,
  BOOKING_UTC_OFFSET_HOURS,
  MEETING_DURATION_MINUTES,
  WORKING_HOURS,
  type WorkingWindow,
} from "@/lib/booking/config";

interface BogotaDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

const BOGOTA_PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BOOKING_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  weekday: "short",
});

const BOGOTA_DATE_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BOOKING_TIMEZONE,
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const BOGOTA_TIME_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BOOKING_TIMEZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function formatBogotaDateParts(
  parts: Pick<BogotaDateParts, "year" | "month" | "day">,
): string {
  return `${String(parts.year).padStart(4, "0")}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function formatBogotaDate(date: Date): string {
  return formatBogotaDateParts(getBogotaParts(date));
}

function getBogotaParts(date: Date): BogotaDateParts {
  const bags = Object.fromEntries(
    BOGOTA_PARTS_FORMATTER.formatToParts(date).map((part) => [
      part.type,
      part.value,
    ]),
  );

  // Some engines emit "24" for midnight; normalize to 0.
  const rawHour = Number(bags.hour);
  const hour = rawHour === 24 ? 0 : rawHour;

  return {
    year: Number(bags.year),
    month: Number(bags.month),
    day: Number(bags.day),
    hour,
    minute: Number(bags.minute),
    second: Number(bags.second),
    weekday: WEEKDAY_INDEX[bags.weekday ?? ""] ?? 0,
  };
}

/** `hour` may be 24 to represent end-of-day midnight. */
export function bogotaWallTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  return new Date(
    Date.UTC(
      year,
      month - 1,
      day,
      hour - BOOKING_UTC_OFFSET_HOURS,
      minute,
      0,
      0,
    ),
  );
}

export function parseBogotaDateString(date: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function addBogotaCalendarDays(date: string, days: number): string {
  const { year, month, day } = parseBogotaDateString(date);
  const utc = bogotaWallTimeToUtc(year, month, day, 12, 0);
  return formatBogotaDate(addMinutes(utc, days * 24 * 60));
}

export function meetingEndFromStart(startAt: Date): Date {
  return addMinutes(startAt, MEETING_DURATION_MINUTES);
}

export function getWorkingWindowsForDate(date: string): readonly WorkingWindow[] {
  const { year, month, day } = parseBogotaDateString(date);
  const noonUtc = bogotaWallTimeToUtc(year, month, day, 12, 0);
  const weekday = getBogotaParts(noonUtc).weekday;
  return WORKING_HOURS[weekday] ?? [];
}

export function isDateWithinBookingHorizon(
  date: string,
  now: Date = new Date(),
): boolean {
  const today = formatBogotaDate(now);
  const last = addBogotaCalendarDays(today, BOOKING_HORIZON_DAYS);
  return date >= today && date <= last;
}

export function isStartAlignedToDuration(startAt: Date): boolean {
  const parts = getBogotaParts(startAt);
  return parts.second === 0 && parts.minute % MEETING_DURATION_MINUTES === 0;
}

function toMinutes(hour: number, minute: number): number {
  return hour * 60 + minute;
}

export function isWithinWorkingHours(startAt: Date, endAt: Date): boolean {
  if (endAt.getTime() - startAt.getTime() !== MEETING_DURATION_MINUTES * 60_000) {
    return false;
  }

  const start = getBogotaParts(startAt);
  const date = formatBogotaDateParts(start);
  const windows = getWorkingWindowsForDate(date);
  const startMinutes = toMinutes(start.hour, start.minute);

  for (const window of windows) {
    const windowStart = toMinutes(window.startHour, window.startMinute);
    const windowEnd = toMinutes(window.endHour, window.endMinute);

    if (window.endHour === 24) {
      // Overnight window ending at midnight: allow last slot 23:30–00:00.
      // Duration is already enforced above, so the end instant is implied.
      if (
        startMinutes >= windowStart &&
        startMinutes + MEETING_DURATION_MINUTES <= 24 * 60
      ) {
        return true;
      }
      continue;
    }

    if (
      startMinutes >= windowStart &&
      startMinutes + MEETING_DURATION_MINUTES <= windowEnd &&
      isSameBogotaDate(start, addMinutes(endAt, -1))
    ) {
      return true;
    }
  }

  return false;
}

function isSameBogotaDate(
  start: Pick<BogotaDateParts, "year" | "month" | "day">,
  instant: Date,
): boolean {
  const parts = getBogotaParts(instant);
  return (
    parts.year === start.year &&
    parts.month === start.month &&
    parts.day === start.day
  );
}

export function formatBogotaOffsetIso(date: Date): string {
  const parts = getBogotaParts(date);
  const offset = BOOKING_UTC_OFFSET_HOURS;
  const sign = offset <= 0 ? "-" : "+";
  const abs = Math.abs(offset);
  return `${String(parts.year).padStart(4, "0")}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}T${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}:${String(parts.second).padStart(2, "0")}${sign}${String(abs).padStart(2, "0")}:00`;
}

export function normalizeBogotaSlotStart(date: Date): Date {
  const parts = getBogotaParts(date);
  return bogotaWallTimeToUtc(
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
  );
}

export function formatBogotaRangeLabel(startAt: Date, endAt: Date): string {
  const dateLabel = BOGOTA_DATE_LABEL_FORMATTER.format(startAt);
  return `${dateLabel}, ${BOGOTA_TIME_LABEL_FORMATTER.format(startAt)} – ${BOGOTA_TIME_LABEL_FORMATTER.format(endAt)} (${BOOKING_TIMEZONE})`;
}
