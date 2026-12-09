// Lumina Stay - Add hotel rating validation
// Feature group: Discovery

export interface HotelRatingInput {
  [key: string]: unknown;
}

export interface HotelRatingResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const HotelRatingFields = [
  "rating", "reviewCount", "minimumRating"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateHotelRating(
  input: HotelRatingInput
): HotelRatingResult {
  const provided = HotelRatingFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = HotelRatingFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = HotelRatingFields.length;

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
