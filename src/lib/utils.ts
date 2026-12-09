import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
  });
}

export function formatDateRange(checkIn: string, checkOut: string): string {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const nights = Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24));
  return `${formatDate(checkIn, { month: "short", day: "numeric" })} – ${formatDate(checkOut, { month: "short", day: "numeric" })} · ${nights} night${nights > 1 ? "s" : ""}`;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  return Math.max(1, Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24)));
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function generateConfirmationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "LM-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    boutique: "Boutique",
    luxury: "Luxury",
    eco: "Eco-Friendly",
    business: "Business",
    resort: "Resort",
    urban: "Urban",
  };
  return labels[category] || category;
}

export function getAmenityLabel(amenity: string): string {
  const labels: Record<string, string> = {
    wifi: "High-speed WiFi",
    pool: "Pool",
    spa: "Spa & Wellness",
    gym: "Fitness Center",
    restaurant: "Restaurant",
    bar: "Bar / Lounge",
    parking: "Parking",
    ev_charging: "EV Charging",
    workspace: "Co-working Space",
    pet_friendly: "Pet Friendly",
    sustainable: "Sustainable Practices",
    rooftop: "Rooftop",
    beach_access: "Beach Access",
    airport_shuttle: "Airport Shuttle",
    yoga: "Yoga & Meditation",
  };
  return labels[amenity] || amenity;
}

export function getSustainabilityLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Very Good";
  if (score >= 55) return "Good";
  return "Fair";
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trim() + "…";
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Derives the real status of a booking from its dates (cancelled always wins). */
export function getEffectiveStatus(
  status: string,
  checkIn: string,
  checkOut: string,
  now: Date = new Date()
): "upcoming" | "active" | "completed" | "cancelled" {
  if (status === "cancelled") return "cancelled";
  const today = toISODate(now);
  if (checkOut < today) return "completed";
  if (checkIn <= today) return "active";
  return "upcoming";
}
