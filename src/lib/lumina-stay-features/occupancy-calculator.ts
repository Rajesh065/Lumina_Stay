// Lumina Stay - Add room occupancy calculations
// Feature group: Hotel Operations

export interface OccupancyCalculatorInput {
  [key: string]: unknown;
}

export interface OccupancyCalculatorResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const OccupancyCalculatorFields = [
  "occupiedRooms", "availableRooms", "totalRooms"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateOccupancyCalculator(
  input: OccupancyCalculatorInput
): OccupancyCalculatorResult {
  const provided = OccupancyCalculatorFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = OccupancyCalculatorFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = OccupancyCalculatorFields.length;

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
