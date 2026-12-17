import type { AvailabilitySlot } from "@/lib/booking/availability";

const CLOCK = /^(\d{2}):(\d{2})$/;
const ISO_STAMP = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/;
const MINUTES_PER_DAY = 24 * 60;

export interface OpenHourRange {
  readonly startMin: number;
  readonly endMin: number;
}

export interface HourRecommendation {
  readonly hm: string;
  /** True when nothing later is open, so `hm` is earlier the same day. */
  readonly wrapped: boolean;
}

interface TimedSlot {
  readonly slot: AvailabilitySlot;
  readonly hm: string;
  readonly startMin: number;
  readonly endMin: number;
}

function bogotaClock(iso: string): string | null {
  const match = ISO_STAMP.exec(iso);
  if (!match) return null;
  return `${match[2]}:${match[3]}`;
}

function minutesOnDay(iso: string, day: string): number | null {
  const match = ISO_STAMP.exec(iso);
  if (!match) return null;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  if (match[1] === day) return minutes;
  if (match[1] > day) return minutes + MINUTES_PER_DAY;
  return null;
}

function clockToMinutes(hm: string): number | null {
  const match = CLOCK.exec(hm);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

function timedOpenSlots(
  slots: readonly AvailabilitySlot[],
  day: string,
): TimedSlot[] {
  const timed: TimedSlot[] = [];
  for (const slot of slots) {
    if (!slot.available) continue;
    const hm = bogotaClock(slot.startAt);
    const startMin = minutesOnDay(slot.startAt, day);
    const endMin = minutesOnDay(slot.endAt, day);
    if (!hm || startMin === null || endMin === null || endMin <= startMin) {
      continue;
    }
    timed.push({ slot, hm, startMin, endMin });
  }
  timed.sort((a, b) => a.startMin - b.startMin);
  return timed;
}

export function findSlotAt(
  slots: readonly AvailabilitySlot[],
  hm: string,
): AvailabilitySlot | null {
  for (const slot of slots) {
    if (slot.available && bogotaClock(slot.startAt) === hm) return slot;
  }
  return null;
}

export function firstOpenClock(
  slots: readonly AvailabilitySlot[],
  day: string,
): string | null {
  return timedOpenSlots(slots, day)[0]?.hm ?? null;
}

export function listOpenHourRanges(
  slots: readonly AvailabilitySlot[],
  day: string,
): OpenHourRange[] {
  const ranges: OpenHourRange[] = [];
  for (const point of timedOpenSlots(slots, day)) {
    const last = ranges[ranges.length - 1];
    if (last && point.startMin <= last.endMin) {
      ranges[ranges.length - 1] = {
        startMin: last.startMin,
        endMin: Math.max(last.endMin, point.endMin),
      };
      continue;
    }
    ranges.push({ startMin: point.startMin, endMin: point.endMin });
  }
  return ranges;
}

function recommendationFor(
  open: readonly TimedSlot[],
  selected: number,
): HourRecommendation | null {
  const containing = open.find(
    (slot) => selected > slot.startMin && selected < slot.endMin,
  );
  if (containing) return { hm: containing.hm, wrapped: false };

  const later = open.find((slot) => slot.startMin > selected);
  if (later) return { hm: later.hm, wrapped: false };

  const earliest = open[0];
  if (!earliest) return null;
  return { hm: earliest.hm, wrapped: true };
}

/**
 * Next bookable start for a wheel time.
 * A minute inside an open meeting window recommends that window's start.
 * Otherwise the next later start, or the earliest start when the day is done.
 */
export function recommendOpenHour(
  slots: readonly AvailabilitySlot[],
  day: string,
  selectedHm: string,
): HourRecommendation | null {
  const selected = clockToMinutes(selectedHm);
  if (selected === null) return null;

  const open = timedOpenSlots(slots, day);
  if (open.length === 0) return null;
  if (open.some((slot) => slot.startMin === selected)) return null;
  return recommendationFor(open, selected);
}

function formatMinutes(total: number, locale: "en" | "es"): string {
  const minutesInDay = ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hour24 = Math.floor(minutesInDay / 60);
  const minute = minutesInDay % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const isPm = hour24 >= 12;
  const clock =
    minute === 0
      ? String(hour12)
      : `${hour12}:${String(minute).padStart(2, "0")}`;
  if (locale === "es") return `${clock} ${isPm ? "p. m." : "a. m."}`;
  return `${clock} ${isPm ? "PM" : "AM"}`;
}

export function formatClockLabel(hm: string, locale: "en" | "es"): string {
  const minutes = clockToMinutes(hm);
  if (minutes === null) return hm;
  return formatMinutes(minutes, locale);
}

function formatRange(range: OpenHourRange, locale: "en" | "es"): string {
  const start = formatMinutes(range.startMin, locale);
  const end = formatMinutes(range.endMin, locale);
  if (locale === "es") return `de ${start} a ${end}`;
  return `${start} to ${end}`;
}

function capitalize(value: string): string {
  if (value.length === 0) return value;
  return value.charAt(0).toLocaleUpperCase("es") + value.slice(1);
}

export function formatOpenHourRanges(
  ranges: readonly OpenHourRange[],
  locale: "en" | "es",
): string {
  if (ranges.length === 0) return "";
  const parts = ranges.map((range) => formatRange(range, locale));
  if (locale === "es") {
    const [first, ...rest] = parts;
    const head = capitalize(first ?? "");
    if (rest.length === 0) return head;
    return `${head} y ${rest.join(" y ")}`;
  }
  if (parts.length === 1) return `From ${parts[0] ?? ""}`;
  const last = parts[parts.length - 1] ?? "";
  const leading = parts.slice(0, -1).join(", ");
  return `From ${leading} and from ${last}`;
}
