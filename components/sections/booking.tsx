"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
} from "react";
import {
  BOOKING_HORIZON_DAYS,
  BOOKING_TIMEZONE,
  MEETING_DURATION_MINUTES,
} from "@/lib/booking/config";
import {
  ApiRequestError,
  createMeeting,
  fetchAvailability,
} from "@/lib/api/client";
import { useRecaptchaToken } from "@/components/recaptcha/use-recaptcha-token";
import type { AvailabilitySlot } from "@/lib/booking/availability";
import {
  findSlotAt,
  firstOpenClock,
  recommendOpenHour,
} from "@/lib/booking/open-hours";
import {
  BookingTimePicker,
  type AvailabilityLoadStatus,
} from "@/components/sections/booking-time-picker";
import { FadeSwap } from "@/components/motion/fade-swap";
import {
  BOOKING_WIZARD_STEPS,
  BookingWizard,
  type BookingWizardStep,
} from "@/components/sections/booking-wizard";
import {
  stepDirection,
  type StepMotion,
} from "@/components/sections/step-direction";
import { useSite, type Locale } from "@/components/shell/site-provider";
import { useInView } from "@/lib/dom/use-in-view";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha/config";
import {
  validatePersonFields,
  type PersonFieldKey,
} from "@/lib/validation/fields";
import { fieldMessagesByLocale } from "@/lib/validation/field-messages";

const copy = {
  en: {
    headline: "Pick a time that works.",
    sub: `${MEETING_DURATION_MINUTES}-minute intro`,
    weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const,
    rateLimited:
      "Too many booking attempts were made in a short period. Please wait a few minutes and try again.",
    recaptchaUnavailable:
      "We couldn't verify this request. Reload the page and try again.",
    recaptchaRejected:
      "We couldn't verify this request. Please try again in a few minutes.",
    slotTaken:
      "That time was just taken. Please choose another available time.",
    submit: "Request meeting",
    submitting: "Sending",
    sent: "Sent",
    retry: "Try again",
    success:
      "Your meeting request was received. We'll contact you shortly to confirm the time.",
    back: "Book another time",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    fields: fieldMessagesByLocale.en,
  },
  es: {
    headline: "Elige un horario.",
    sub: `Intro de ${MEETING_DURATION_MINUTES} minutos`,
    weekdays: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"] as const,
    rateLimited:
      "Se hicieron demasiados intentos en poco tiempo. Espera unos minutos e inténtalo de nuevo.",
    recaptchaUnavailable:
      "No pudimos verificar la solicitud. Recarga la página e inténtalo de nuevo.",
    recaptchaRejected:
      "No pudimos verificar la solicitud. Inténtalo de nuevo en unos minutos.",
    slotTaken:
      "Ese horario acaba de ocuparse. Elige otro disponible.",
    submit: "Solicitar reunión",
    submitting: "Enviando",
    sent: "Enviado",
    retry: "Intentar de nuevo",
    success:
      "Recibimos tu solicitud. Te contactaremos pronto para confirmar el horario.",
    back: "Agendar otro horario",
    prevMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    fields: fieldMessagesByLocale.es,
  },
} as const;

function formatBogotaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days, 17, 0, 0));
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(utc);
}

function parseDateParts(date: string): { year: number; month: number; day: number } {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

function toDateString(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0, 12, 0, 0)).getUTCDate();
}

function mondayIndex(year: number, month: number, day: number): number {
  const js = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
  return js === 0 ? 6 : js - 1;
}

function formatSlotLabel(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", {
    timeZone: BOOKING_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

function formatSelectedDay(date: string, locale: Locale): string {
  const { year, month, day } = parseDateParts(date);
  const utc = new Date(Date.UTC(year, month - 1, day, 17, 0, 0));
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", {
    timeZone: BOOKING_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(utc);
}

function formatMonthTitle(year: number, month: number, locale: Locale): string {
  const utc = new Date(Date.UTC(year, month - 1, 1, 17, 0, 0));
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", {
    timeZone: BOOKING_TIMEZONE,
    month: "long",
    year: "numeric",
  }).format(utc);
}

interface MonthCell {
  date: string | null;
  bookable: boolean;
}

function buildMonthGrid(
  year: number,
  month: number,
  minDate: string,
  maxDate: string,
): MonthCell[] {
  const total = daysInMonth(year, month);
  const offset = mondayIndex(year, month, 1);
  const cells: MonthCell[] = [];

  for (let i = 0; i < offset; i += 1) {
    cells.push({ date: null, bookable: false });
  }

  for (let day = 1; day <= total; day += 1) {
    const date = toDateString(year, month, day);
    cells.push({
      date,
      bookable: date >= minDate && date <= maxDate,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ date: null, bookable: false });
  }

  return cells;
}

const AVAILABILITY_LOAD_MARGIN = "800px 0px";

function availabilityView(
  enabled: boolean,
  date: string,
  loadedDate: string | null,
  status: AvailabilityLoadStatus,
  slots: readonly AvailabilitySlot[],
): { status: AvailabilityLoadStatus; slots: readonly AvailabilitySlot[] } {
  if (loadedDate === date) return { status, slots };
  return { status: enabled ? "loading" : "idle", slots: [] };
}

export function Booking(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const { getRecaptchaToken } = useRecaptchaToken();
  const sectionRef = useRef<HTMLElement>(null);
  const shouldLoadAvailability = useInView(
    sectionRef,
    AVAILABILITY_LOAD_MARGIN,
    true,
  );

  const today = useMemo(() => formatBogotaToday(), []);
  const maxDate = useMemo(
    () => addDays(today, BOOKING_HORIZON_DAYS),
    [today],
  );
  const todayParts = parseDateParts(today);

  const [viewYear, setViewYear] = useState(todayParts.year);
  const [viewMonth, setViewMonth] = useState(todayParts.month);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityLoadStatus>("idle");
  const [time, setTime] = useState("09:00");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [wizardStep, setWizardStep] = useState<BookingWizardStep>("name");
  const [direction, setDirection] = useState<StepMotion>("forward");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<PersonFieldKey, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const revealAfterDate = useRef(false);
  const deliveredMessage = useRef<string | null>(null);
  const successTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const visible = availabilityView(
    shouldLoadAvailability,
    date,
    loadedDate,
    availabilityStatus,
    slots,
  );

  function moveToWizardStep(next: BookingWizardStep): void {
    setDirection(stepDirection(BOOKING_WIZARD_STEPS, wizardStep, next));
    setWizardStep(next);
  }

  function changeAnswer(field: PersonFieldKey, value: string): void {
    if (field === "name") setName(value);
    else if (field === "email") setEmail(value);
    else setPhone(value);
    clearFieldError(field);
  }

  function clearFieldError(field: PersonFieldKey): void {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, today, maxDate),
    [viewYear, viewMonth, today, maxDate],
  );

  const canGoPrev = toDateString(viewYear, viewMonth, 1) > toDateString(
    todayParts.year,
    todayParts.month,
    1,
  );
  const maxParts = parseDateParts(maxDate);
  const canGoNext =
    viewYear < maxParts.year ||
    (viewYear === maxParts.year && viewMonth < maxParts.month);

  useEffect(() => () => clearTimeout(successTimer.current), []);

  useEffect(() => {
    if (!shouldLoadAvailability) return;

    let cancelled = false;
    const requestedDate = date;
    const timer = window.setTimeout(() => {
      fetchAvailability(requestedDate)
        .then((result) => {
          if (cancelled) return;
          setSlots(result.slots);
          const first = firstOpenClock(result.slots, requestedDate);
          if (first) setTime(first);
          if (revealAfterDate.current) {
            revealAfterDate.current = false;
            if (first) setDetailsOpen(true);
          }
          setLoadedDate(requestedDate);
          setAvailabilityStatus("ready");
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          revealAfterDate.current = false;
          setSlots([]);
          setLoadedDate(requestedDate);
          if (err instanceof ApiRequestError && err.status === 429) {
            setAvailabilityStatus("limited");
            return;
          }
          setAvailabilityStatus("error");
        });
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [date, shouldLoadAvailability]);

  async function refreshSlots(): Promise<void> {
    const result = await fetchAvailability(date);
    setSlots(result.slots);
  }

  const selectedSlot =
    visible.status === "ready" ? findSlotAt(visible.slots, time) : null;

  function selectDate(next: string): void {
    setError(null);
    if (next === date) {
      if (findSlotAt(visible.slots, time)) setDetailsOpen(true);
      return;
    }
    revealAfterDate.current = true;
    setDate(next);
  }

  function selectTime(next: string): void {
    setTime(next);
    setError(null);
    if (findSlotAt(visible.slots, next)) setDetailsOpen(true);
  }

  function shiftMonth(delta: number): void {
    let month = viewMonth + delta;
    let year = viewYear;
    if (month < 1) {
      month = 12;
      year -= 1;
    } else if (month > 12) {
      month = 1;
      year += 1;
    }
    setViewYear(year);
    setViewMonth(month);
  }

  async function requestMeeting(): Promise<void> {
    if (!selectedSlot || submitting) throw new Error("Already sending.");

    const nextFieldErrors = validatePersonFields(
      { name, email, phone },
      t.fields,
    );
    setFieldErrors(nextFieldErrors);
    const invalid = firstPersonError(nextFieldErrors);
    if (invalid) {
      moveToWizardStep(invalid);
      setError(null);
      throw new Error("Details are incomplete.");
    }

    setSubmitting(true);
    setError(null);

    const recaptchaToken = await getRecaptchaToken(RECAPTCHA_ACTIONS.meeting);
    if (!recaptchaToken) {
      setSubmitting(false);
      setError(t.recaptchaUnavailable);
      throw new Error("Verification is unavailable.");
    }

    const bookedStart = selectedSlot.startAt;
    try {
      const result = await createMeeting({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        startAt: bookedStart,
        recaptchaToken,
        privacyConsent: true,
      });
      const remaining = visible.slots.map((slot) =>
        slot.startAt === bookedStart ? { ...slot, available: false } : slot,
      );
      setSlots(remaining);
      const next = recommendOpenHour(remaining, date, time);
      if (next) setTime(next.hm);
      deliveredMessage.current = result.message || t.success;
      try {
        await refreshSlots();
      } catch {
        /* keep optimistic unavailable state */
      }
    } catch (err: unknown) {
      setSubmitting(false);
      await reportBookingFailure(err, bookedStart);
      throw err;
    }
  }

  async function reportBookingFailure(
    err: unknown,
    bookedStart: string,
  ): Promise<void> {
    if (!(err instanceof ApiRequestError)) {
      setError("Unable to book that meeting. Please try again.");
      return;
    }
    if (err.status === 409) {
      setError(t.slotTaken);
      setSlots((current) =>
        current.map((slot) =>
          slot.startAt === bookedStart ? { ...slot, available: false } : slot,
        ),
      );
      try {
        await refreshSlots();
      } catch {
        /* keep the optimistic unavailable state */
      }
      return;
    }
    if (err.status === 429) {
      setError(t.rateLimited);
      return;
    }
    if (err.status === 403) {
      setError(t.recaptchaRejected);
      return;
    }
    if (err.status === 400 && err.body.details) {
      const fromApi = personErrorsFromDetails(err.body.details);
      if (Object.keys(fromApi).length > 0) {
        setFieldErrors(fromApi);
        const invalid = firstPersonError(fromApi);
        if (invalid) moveToWizardStep(invalid);
        setError(null);
        return;
      }
      if (err.body.details.recaptchaToken) {
        setError(t.recaptchaUnavailable);
        return;
      }
      setError(err.body.message);
      return;
    }
    setError(err.body.message);
  }

  function revealSuccess(): void {
    clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => {
      setSuccessMessage(deliveredMessage.current ?? t.success);
      setName("");
      setEmail("");
      setPhone("");
      setFieldErrors({});
      moveToWizardStep("name");
      setSubmitting(false);
    }, 1100);
  }

  return (
    <section
      ref={sectionRef}
      id="book"
      className="relative scroll-mt-24 py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="booking-heading"
    >
      <div className="relative mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <h2
          id="booking-heading"
          className="max-w-2xl font-sans text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-ink"
        >
          {t.headline}
        </h2>
        <p className="mt-4 max-w-xl text-base text-ink-2">
          {t.sub}
        </p>

        <FadeSwap
          className="mt-10"
          showSecondary={Boolean(successMessage)}
          primary={
          <div
            className="booking-schedule"
            data-open={detailsOpen ? "true" : "false"}
          >
            <div className="min-w-0">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-sans text-lg font-medium tracking-tight text-ink capitalize">
                  {formatMonthTitle(viewYear, viewMonth, locale)}
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={t.prevMonth}
                    disabled={!canGoPrev}
                    onClick={() => shiftMonth(-1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-25"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label={t.nextMonth}
                    disabled={!canGoNext}
                    onClick={() => shiftMonth(1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-25"
                  >
                    ›
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center">
                {t.weekdays.map((day) => (
                  <div
                    key={day}
                    className="pb-2 text-[0.65rem] uppercase tracking-[0.12em] text-ink-3"
                  >
                    {day}
                  </div>
                ))}
                {cells.map((cell, index) => {
                  if (!cell.date) {
                    return <div key={`empty-${index}`} className="h-10" />;
                  }

                  const dayDate = cell.date;
                  const dayNum = parseDateParts(dayDate).day;
                  const selected = dayDate === date;
                  const isToday = dayDate === today;

                  return (
                    <button
                      key={dayDate}
                      type="button"
                      disabled={!cell.bookable}
                      onClick={() => {
                        selectDate(dayDate);
                      }}
                      className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors ${
                        !cell.bookable
                          ? "cursor-not-allowed text-ink-3/40"
                          : selected
                            ? "bg-ink font-medium text-paper"
                            : "text-ink hover:bg-paper-2"
                      }`}
                    >
                      {dayNum}
                      {isToday && !selected ? (
                        <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-ink/70" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-12 min-w-0 lg:mt-0">
              <BookingTimePicker
                day={date}
                dayLabel={formatSelectedDay(date, locale)}
                slots={visible.slots}
                status={visible.status}
                time={time}
                onTimeChange={selectTime}
              />
            </div>

            <div
              className="booking-details"
              inert={!detailsOpen}
              aria-hidden={!detailsOpen}
            >
              <div className="booking-details-inner">
                <BookingWizard
                  step={wizardStep}
                  direction={direction}
                  onStepChange={moveToWizardStep}
                  values={{ name, email, phone }}
                  onChange={changeAnswer}
                  fieldErrors={fieldErrors}
                  slotLabel={
                    selectedSlot
                      ? `${formatSelectedDay(date, locale)} ${formatSlotLabel(selectedSlot.startAt, locale)}`
                      : null
                  }
                  submitError={error}
                  submitting={submitting}
                  sendLabel={t.submit}
                  pendingLabel={t.submitting}
                  successLabel={t.sent}
                  retryLabel={t.retry}
                  onSubmit={requestMeeting}
                  onSendSuccess={revealSuccess}
                />
              </div>
            </div>
          </div>
          }
          secondary={
            <div className="max-w-xl border-t border-line pt-8">
              <p className="text-base leading-relaxed text-ink">
                {successMessage}
              </p>
              <button
                type="button"
                className="mt-4 text-sm text-ink-2 underline underline-offset-4 transition-colors hover:text-ink"
                onClick={() => {
                  setSuccessMessage(null);
                }}
              >
                {t.back}
              </button>
            </div>
          }
        />
      </div>
    </section>
  );
}

function firstPersonError(
  errors: Partial<Record<PersonFieldKey, string>>,
): PersonFieldKey | null {
  for (const key of ["name", "email", "phone"] as const) {
    if (errors[key]) return key;
  }
  return null;
}

function personErrorsFromDetails(
  details: Record<string, string[]>,
): Partial<Record<PersonFieldKey, string>> {
  const fromApi: Partial<Record<PersonFieldKey, string>> = {};
  for (const key of ["name", "email", "phone"] as const) {
    const message = details[key]?.[0];
    if (message) fromApi[key] = message;
  }
  return fromApi;
}
