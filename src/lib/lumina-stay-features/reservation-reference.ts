// Lumina Stay - Add reservation reference generation
// Feature group: Reservations

export interface ReservationReferenceInput {
  [key: string]: unknown;
}

export interface ReservationReferenceResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const ReservationReferenceFields = [
  "bookingId", "createdAt", "guestId"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateReservationReference(
  input: ReservationReferenceInput
): ReservationReferenceResult {
  const provided = ReservationReferenceFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = ReservationReferenceFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = ReservationReferenceFields.length;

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
