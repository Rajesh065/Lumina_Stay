// Lumina Stay - Add reservation timeline generation
// Feature group: Reservations

export interface BookingTimelineInput {
  [key: string]: unknown;
}

export interface BookingTimelineResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const BookingTimelineFields = [
  "createdAt", "confirmedAt", "checkIn", "checkOut"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateBookingTimeline(
  input: BookingTimelineInput
): BookingTimelineResult {
  const provided = BookingTimelineFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = BookingTimelineFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = BookingTimelineFields.length;

  const score = total === 0
    ? 100
    : Math.round((provided.length / total) * 100);

  return {
    valid: missing.length === 0,
    score,
    provided: [...provided],
    missing: [...missing],
    errors: missing.map((field) => "Missing required field: " + field),
  };
}
