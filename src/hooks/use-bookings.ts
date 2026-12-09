"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { bookings as seedBookings } from "@/data/mock";
import { DEMO_ID } from "@/lib/auth";
import { bookingsStore } from "@/lib/user-data";
import { useAuth } from "@/hooks/use-auth";
import type { Booking } from "@/types";

const EMPTY: Booking[] = [];

/** The demo account starts with the sample trips; everyone else starts empty. */
function listFor(all: Record<string, Booking[]>, userId: string | null): Booking[] {
  if (!userId) return EMPTY;
  if (all[userId]) return all[userId];
  return userId === DEMO_ID ? seedBookings : EMPTY;
}

export function useBookings() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const all = useSyncExternalStore(bookingsStore.subscribe, bookingsStore.read, bookingsStore.server);
  const bookings = useMemo(() => listFor(all, userId), [all, userId]);

  const addBooking = useCallback(
    (booking: Booking) => {
      if (!userId) return;
      const cur = bookingsStore.read();
      bookingsStore.write({ ...cur, [userId]: [booking, ...listFor(cur, userId)] });
    },
    [userId]
  );

  const cancelBooking = useCallback(
    (id: string) => {
      if (!userId) return;
      const cur = bookingsStore.read();
      bookingsStore.write({
        ...cur,
        [userId]: listFor(cur, userId).map((b) => (b.id === id ? { ...b, status: "cancelled" as const } : b)),
      });
    },
    [userId]
  );

  return { bookings, addBooking, cancelBooking };
}
