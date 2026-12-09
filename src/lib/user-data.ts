import { createStore } from "@/lib/local-store";
import type { Booking } from "@/types";

/** Bookings keyed by user id. */
export const bookingsStore = createStore<Record<string, Booking[]>>("lumina-bookings-v2", {});

/** Saved hotel slugs keyed by user id. */
export const favoritesStore = createStore<Record<string, string[]>>("lumina-favorites-v1", {});

/** Support requests submitted from the Help page. */
export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}
export const supportStore = createStore<SupportTicket[]>("lumina-support-v1", []);
