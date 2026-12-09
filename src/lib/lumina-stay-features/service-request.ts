// Lumina Stay - Add hotel service request tracking
// Feature group: Hotel Operations

export interface ServiceRequestInput {
  [key: string]: unknown;
}

export interface ServiceRequestResult {
  valid: boolean;
  score: number;
  provided: string[];
  missing: string[];
  errors: string[];
}

export const ServiceRequestFields = [
  "requestId", "guestId", "status", "createdAt"
] as const;

function isProvided(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return true;
  return typeof value === "object" && Object.keys(value as object).length > 0;
}

export function validateServiceRequest(
  input: ServiceRequestInput
): ServiceRequestResult {
  const provided = ServiceRequestFields.filter(
    (field) => isProvided(input[field])
  );

  const missing = ServiceRequestFields.filter(
    (field) => !isProvided(input[field])
  );

  const total = ServiceRequestFields.length;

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
