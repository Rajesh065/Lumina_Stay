// Lumina Stay - Add guest check-in readiness checks
// Feature group: Guest Experience

export interface CheckInReadinessInput {
  [key: string]: unknown;
}

export interface CheckInReadinessResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const CheckInReadinessFields = [
  "bookingConfirmed", "paymentComplete", "guestDetailsComplete"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateCheckInReadiness(
  input: CheckInReadinessInput
): CheckInReadinessResult {
  const provided = CheckInReadinessFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = CheckInReadinessFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = CheckInReadinessFields.length;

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
