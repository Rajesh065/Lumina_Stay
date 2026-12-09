// Lumina Stay - Add hotel distance estimation
// Feature group: Discovery

export interface DistanceEstimatorInput {
  [key: string]: unknown;
}

export interface DistanceEstimatorResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const DistanceEstimatorFields = [
  "latitude", "longitude", "targetLatitude", "targetLongitude"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateDistanceEstimator(
  input: DistanceEstimatorInput
): DistanceEstimatorResult {
  const provided = DistanceEstimatorFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = DistanceEstimatorFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = DistanceEstimatorFields.length;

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
