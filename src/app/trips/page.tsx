"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import { useBookings } from "@/hooks/use-bookings";
import { RequireAuth } from "@/components/auth/require-auth";
import { getHotelById } from "@/data/mock";
import { formatPrice, formatDateRange, getEffectiveStatus, cn } from "@/lib/utils";
import type { Booking } from "@/types";

const statusStyles: Record<string, string> = {
  upcoming: "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  active: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  completed: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};

function TripsContent() {
  const { bookings, cancelBooking } = useBookings();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const withStatus = bookings.map((b) => ({
    ...b,
    status: getEffectiveStatus(b.status, b.checkIn, b.checkOut),
  })) as Booking[];

  const upcoming = withStatus
    .filter((b) => b.status === "upcoming" || b.status === "active")
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const past = withStatus
    .filter((b) => b.status === "completed" || b.status === "cancelled")
    .sort((a, b) => b.checkIn.localeCompare(a.checkIn));

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Trips</h1>
          <p className="text-slate-500 mt-1">Upcoming and past stays</p>
        </div>
        <Link href="/hotels">
          <Button>Find a stay</Button>
        </Link>
      </div>

      {upcoming.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-4">Upcoming</h2>
          <div className="space-y-4">
            {upcoming.map((b) => {
              const hotel = getHotelById(b.hotelId);
              return (
                <Card key={b.id} className="overflow-hidden">
                  <div className="flex flex-col sm:flex-row">
                    <SafeImage
                      src={b.hotelImage}
                      alt={b.hotelName}
                      className="sm:w-48 h-36 sm:h-auto object-cover shrink-0"
                    />
                    <CardContent className="flex-1 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-lg">{b.hotelName}</h3>
                          <span
                            className={cn(
                              "text-xs px-2.5 py-0.5 rounded-full font-medium capitalize",
                              statusStyles[b.status]
                            )}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">{b.roomName}</p>
                        <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-2">
                          <CalendarDays className="h-4 w-4" />
                          {formatDateRange(b.checkIn, b.checkOut)}
                        </p>
                        <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                          <Users className="h-4 w-4" />
                          {b.guests} guest{b.guests > 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div>
                          <p className="text-sm font-medium">{formatPrice(b.totalPrice)}</p>
                          <p className="text-xs text-slate-400 font-mono">{b.confirmationCode}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {confirmId === b.id ? (
                            <>
                              <span className="text-xs text-slate-500">Cancel this trip?</span>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                  cancelBooking(b.id);
                                  setConfirmId(null);
                                }}
                              >
                                Yes, cancel
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>
                                Keep
                              </Button>
                            </>
                          ) : (
                            <>
                              {hotel && (
                                <Link href={`/hotel/${hotel.slug}`}>
                                  <Button variant="ghost" size="sm">View hotel</Button>
                                </Link>
                              )}
                              <Button variant="ghost" size="sm" onClick={() => setConfirmId(b.id)}>
                                Cancel
                              </Button>
                              <Link href="/concierge">
                                <Button variant="outline" size="sm">
                                  Concierge <ArrowRight className="h-3.5 w-3.5" />
                                </Button>
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4">Past &amp; cancelled</h2>
          <div className="space-y-4">
            {past.map((b) => {
              const hotel = getHotelById(b.hotelId);
              return (
                <Card key={b.id} className={cn("overflow-hidden", b.status === "cancelled" && "opacity-70")}>
                  <div className="flex flex-col sm:flex-row">
                    <SafeImage
                      src={b.hotelImage}
                      alt={b.hotelName}
                      className="sm:w-40 h-28 sm:h-auto object-cover shrink-0"
                    />
                    <CardContent className="flex-1 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold">{b.hotelName}</h3>
                          <p className="text-sm text-slate-500">{b.roomName}</p>
                          <p className="text-xs text-slate-400 mt-1">{formatDateRange(b.checkIn, b.checkOut)}</p>
                        </div>
                        <span
                          className={cn(
                            "text-xs px-2.5 py-0.5 rounded-full font-medium capitalize",
                            statusStyles[b.status]
                          )}
                        >
                          {b.status}
                        </span>
                      </div>
                      {hotel && b.status === "completed" && (
                        <Link href={`/hotel/${hotel.slug}`} className="inline-block mt-3">
                          <Button variant="soft" size="sm">Book again</Button>
                        </Link>
                      )}
                    </CardContent>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {bookings.length === 0 && (
        <div className="text-center py-16">
          <MapPin className="h-12 w-12 mx-auto text-slate-300 mb-4" />
          <h2 className="text-lg font-semibold">No trips yet</h2>
          <p className="text-slate-500 mt-1">Start exploring stays that match your style</p>
          <Link href="/hotels">
            <Button className="mt-6">Browse hotels</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function TripsPage() {
  return (
    <RequireAuth>
      <TripsContent />
    </RequireAuth>
  );
}
