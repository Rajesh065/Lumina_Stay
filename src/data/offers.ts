import type { HotelCategory } from "@/types";

export type OfferTag = "Members" | "Long stay" | "Eco" | "Seasonal" | "City";

export interface Offer {
  code: string;
  title: string;
  description: string;
  percent: number;
  minNights: number;
  /** Restrict to these hotel categories. Omit for all hotels. */
  categories?: HotelCategory[];
  validUntil: string; // YYYY-MM-DD, inclusive
  tag: OfferTag;
  href: string; // where "Browse eligible stays" goes
}

export const offers: Offer[] = [
  {
    code: "WELCOME10",
    title: "Welcome offer",
    description: "10% off your stay at any Lumina hotel. A thank-you for booking with us.",
    percent: 10,
    minNights: 1,
    validUntil: "2027-12-31",
    tag: "Members",
    href: "/hotels",
  },
  {
    code: "LONGSTAY15",
    title: "Stay longer, save more",
    description: "15% off when you book five nights or more. Ideal for remote workers and slow travel.",
    percent: 15,
    minNights: 5,
    validUntil: "2027-12-31",
    tag: "Long stay",
    href: "/hotels",
  },
  {
    code: "GREEN12",
    title: "Eco-stay bonus",
    description: "12% off our eco-certified hotels, because sustainable travel should be rewarding.",
    percent: 12,
    minNights: 2,
    categories: ["eco"],
    validUntil: "2027-09-30",
    tag: "Eco",
    href: "/hotels?category=eco",
  },
  {
    code: "WINTER20",
    title: "Winter escape",
    description: "20% off luxury and resort stays of three nights or more this winter.",
    percent: 20,
    minNights: 3,
    categories: ["luxury", "resort"],
    validUntil: "2027-02-28",
    tag: "Seasonal",
    href: "/hotels?category=luxury",
  },
  {
    code: "CITY8",
    title: "City break",
    description: "8% off boutique, urban and business hotels for stays of two nights or more.",
    percent: 8,
    minNights: 2,
    categories: ["boutique", "urban", "business"],
    validUntil: "2027-06-30",
    tag: "City",
    href: "/hotels?category=urban",
  },
];

export function findOffer(code: string): Offer | undefined {
  const c = code.trim().toUpperCase();
  return offers.find((o) => o.code === c);
}

export type OfferCheck = { ok: true; offer: Offer } | { ok: false; error: string };

/** Validates a promo code against a booking. `today` is YYYY-MM-DD. */
export function checkOffer(
  code: string,
  ctx: { category: HotelCategory; nights: number; today: string }
): OfferCheck {
  const offer = findOffer(code);
  if (!offer) return { ok: false, error: "That promo code isn’t valid." };
  if (ctx.today && offer.validUntil < ctx.today) return { ok: false, error: `${offer.code} has expired.` };
  if (ctx.nights < offer.minNights) {
    return { ok: false, error: `${offer.code} needs a stay of ${offer.minNights}+ nights.` };
  }
  if (offer.categories && !offer.categories.includes(ctx.category)) {
    return { ok: false, error: `${offer.code} doesn’t apply to this type of hotel.` };
  }
  return { ok: true, offer };
}
