/** Display constants are safe to import from client components. Keep secrets elsewhere. */

export const MEETING_DURATION_MINUTES = 30 as const;
export const PENDING_EXPIRATION_MINUTES = 15 as const;
export const BOOKING_TIMEZONE = "America/Bogota" as const;
export const BOOKING_HORIZON_DAYS = 30 as const;

/** Colombia observes UTC−5 year-round (no DST). */
export const BOOKING_UTC_OFFSET_HOURS = -5 as const;

export interface WorkingWindow {
  readonly startHour: number;
  readonly startMinute: number;
  readonly endHour: number;
  readonly endMinute: number;
}

/** Weekend windows end at midnight, so the last 30-min slot is 23:30–00:00. */
export const WORKING_HOURS: Readonly<Record<number, readonly WorkingWindow[]>> =
  {
    1: [{ startHour: 6, startMinute: 0, endHour: 22, endMinute: 0 }],
    2: [{ startHour: 6, startMinute: 0, endHour: 22, endMinute: 0 }],
    3: [{ startHour: 6, startMinute: 0, endHour: 22, endMinute: 0 }],
    4: [{ startHour: 6, startMinute: 0, endHour: 22, endMinute: 0 }],
    5: [{ startHour: 6, startMinute: 0, endHour: 22, endMinute: 0 }],
    6: [
      { startHour: 6, startMinute: 0, endHour: 10, endMinute: 0 },
      { startHour: 22, startMinute: 0, endHour: 24, endMinute: 0 },
    ],
    0: [
      { startHour: 6, startMinute: 0, endHour: 10, endMinute: 0 },
      { startHour: 22, startMinute: 0, endHour: 24, endMinute: 0 },
    ],
  } as const;

export const RATE_LIMITS = {
  availability: {
    maxRequests: 20,
    windowMs: 5 * 60 * 1000,
  },
  meetings: {
    maxRequests: 5,
    windowMs: 10 * 60 * 1000,
  },
  contact: {
    maxRequests: 3,
    windowMs: 10 * 60 * 1000,
  },
} as const;

export const FIELD_LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  message: 3000,
} as const;
