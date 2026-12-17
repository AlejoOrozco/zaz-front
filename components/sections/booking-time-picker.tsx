"use client";

import type { JSX } from "react";
import TimeWheel from "@/components/ui/time-wheel";
import { useSite, type Locale } from "@/components/shell/site-provider";
import type { AvailabilitySlot } from "@/lib/booking/availability";
import {
  formatClockLabel,
  formatOpenHourRanges,
  listOpenHourRanges,
  recommendOpenHour,
  type HourRecommendation,
} from "@/lib/booking/open-hours";
import { cn } from "@/lib/utils";

/** Matches TimeWheel at rowHeight 40, 5 rows, 12px padding, 12-hour width. */
const WHEEL_HEIGHT_PX = 212;
const WHEEL_WIDTH_PX = 252;
const MINUTE_STEP = 5;

const WHEEL_SURFACE = "var(--paper-3)";
const WHEEL_SELECTION = "color-mix(in srgb, var(--ink) 12%, var(--paper-3))";
const WHEEL_INK = "var(--ink)";

export type AvailabilityLoadStatus = "idle" | "loading" | "ready" | "error" | "limited";

const copy = {
  en: {
    timesLabel: "Available times",
    loading: "Loading times…",
    availabilityError:
      "Sorry, we couldn't load the available hours. Try again in a few minutes.",
    availabilityLimited: "Please wait a moment before loading more times.",
    noSlots: "No open times this day. Try another date.",
    unavailableLead: "This hour isn't available. Does ",
    unavailableTail: " work for you?",
    earlierLead: "This hour isn't available. The earliest open time is ",
    earlierTail: ". Does that work for you?",
    useTime: "Use this time",
  },
  es: {
    timesLabel: "Horarios disponibles",
    loading: "Cargando horarios…",
    availabilityError:
      "Lo sentimos, no pudimos obtener los horarios disponibles. Inténtalo de nuevo en unos minutos.",
    availabilityLimited: "Espera un momento antes de cargar más horarios.",
    noSlots: "No hay horarios este día. Prueba otra fecha.",
    unavailableLead: "Este horario no está disponible. ¿Te funciona a las ",
    unavailableTail: "?",
    earlierLead:
      "Este horario no está disponible. El primero que queda libre es a las ",
    earlierTail: ". ¿Te funciona?",
    useTime: "Usar este horario",
  },
} as const;

function noteForStatus(
  status: AvailabilityLoadStatus,
  hasOpenHours: boolean,
  rangesLabel: string,
  locale: Locale,
): string {
  const t = copy[locale];
  if (status === "idle") return "";
  if (status === "loading") return t.loading;
  if (status === "error") return t.availabilityError;
  if (status === "limited") return t.availabilityLimited;
  if (!hasOpenHours) return t.noSlots;
  return rangesLabel;
}

export function BookingTimePicker({
  day,
  dayLabel,
  slots,
  status,
  time,
  onTimeChange,
}: {
  day: string;
  dayLabel: string;
  slots: readonly AvailabilitySlot[];
  status: AvailabilityLoadStatus;
  time: string;
  onTimeChange: (time: string) => void;
}): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const ranges = listOpenHourRanges(slots, day);
  const hasOpenHours = ranges.length > 0;
  const note = noteForStatus(
    status,
    hasOpenHours,
    formatOpenHourRanges(ranges, locale),
    locale,
  );
  const suggestion =
    status === "ready" && hasOpenHours
      ? recommendOpenHour(slots, day, time)
      : null;
  const showWheel = status === "ready" && hasOpenHours;

  return (
    <div aria-busy={status === "loading"}>
      <p className="text-[0.7rem] uppercase tracking-[0.12em] text-ink-3">
        {t.timesLabel}
      </p>
      <p className="mt-1 text-sm capitalize text-ink-2">{dayLabel}</p>
      {note ? (
        <p
          id="booking-availability-note"
          className={cn(
            "mt-2 max-w-md text-sm leading-relaxed text-pretty",
            status === "loading" ? "text-ink-3" : "text-ink-2",
          )}
          role="status"
        >
          {note}
        </p>
      ) : null}

      {status === "loading" ? (
        <div
          className="mt-6 max-w-full rounded-3xl bg-paper-3"
          style={{ height: WHEEL_HEIGHT_PX, width: WHEEL_WIDTH_PX }}
          aria-hidden="true"
        />
      ) : null}

      {showWheel ? (
        <TimeWheel
          className="mt-6"
          value={time}
          format="12h"
          minuteStep={MINUTE_STEP}
          onChange={onTimeChange}
          ariaLabel={t.timesLabel}
          surfaceColor={WHEEL_SURFACE}
          selectionColor={WHEEL_SELECTION}
          inkColor={WHEEL_INK}
        />
      ) : null}

      {suggestion ? (
        <HourSuggestion
          recommendation={suggestion}
          locale={locale}
          acceptLabel={t.useTime}
          onAccept={onTimeChange}
        />
      ) : null}
    </div>
  );
}

function HourSuggestion({
  recommendation,
  locale,
  acceptLabel,
  onAccept,
}: {
  recommendation: HourRecommendation;
  locale: Locale;
  acceptLabel: string;
  onAccept: (time: string) => void;
}): JSX.Element {
  const t = copy[locale];
  const label = formatClockLabel(recommendation.hm, locale);
  const before = recommendation.wrapped ? t.earlierLead : t.unavailableLead;
  const after = recommendation.wrapped ? t.earlierTail : t.unavailableTail;

  return (
    <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-2" role="status">
      {before}
      <button
        type="button"
        aria-label={`${acceptLabel}: ${label}`}
        onClick={() => onAccept(recommendation.hm)}
        className="font-medium text-ink underline decoration-ink/25 underline-offset-[0.22em] transition-colors duration-150 hover:decoration-ink active:opacity-70"
      >
        {label}
      </button>
      {after}
    </p>
  );
}
