"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, ArrowLeft, Calendar, Users, AlertCircle, ShieldCheck, BadgePercent, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import { getHotelBySlug } from "@/data/mock";
import { useBookings } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { RequireAuth } from "@/components/auth/require-auth";
import { checkOffer } from "@/data/offers";
import {
  formatPrice,
  formatDate,
  nightsBetween,
  generateConfirmationCode,
  generateId,
  toISODate,
  addDays,
} from "@/lib/utils";

const isDate = (v: string | null) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

function BookingContent() {
  const searchParams = useSearchParams();
  const { addBooking } = useBookings();
  const { user } = useAuth();
  const hotelSlug = searchParams.get("hotel") || "";
  const roomId = searchParams.get("room") || "";

  const hotel = getHotelBySlug(hotelSlug);
  const room = hotel?.rooms.find((r) => r.id === roomId) || hotel?.rooms[0];

  const paramIn = searchParams.get("checkIn");
  const paramOut = searchParams.get("checkOut");
  const paramGuests = Number(searchParams.get("guests")) || 2;

  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState(isDate(paramIn) ? paramIn! : "");
  const [checkOut, setCheckOut] = useState(isDate(paramOut) ? paramOut! : "");
  const [guests, setGuests] = useState(Math.max(1, Math.min(paramGuests, room?.capacity ?? paramGuests)));
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    const now = new Date();
    setToday(toISODate(now));
    if (!isDate(paramIn) || !isDate(paramOut)) {
      setCheckIn(toISODate(addDays(now, 14)));
      setCheckOut(toISODate(addDays(now, 18)));
    }
  }, [paramIn, paramOut]);

  if (!hotel || !room) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-bold">Invalid booking link</h1>
        <p className="text-slate-500 mt-2 text-sm">Pick a hotel and room first, then reserve from there.</p>
        <Link href="/hotels">
          <Button className="mt-4">Browse hotels</Button>
        </Link>
      </div>
    );
  }

  const validDates = !!checkIn && !!checkOut && checkOut > checkIn;
  const nights = validDates ? nightsBetween(checkIn, checkOut) : 1;
  const subtotal = room.pricePerNight * nights;
  const promo = promoCode
    ? checkOffer(promoCode, { category: hotel.category, nights, today })
    : null;
  const discount = promo && promo.ok ? Math.round((subtotal * promo.offer.percent) / 100) : 0;
  const serviceFee = Math.round((subtotal - discount) * 0.08);
  const total = subtotal - discount + serviceFee;

  const applyPromo = () => {
    if (!promoInput.trim()) return setPromoMessage("Enter a promo code.");
    const res = checkOffer(promoInput, { category: hotel.category, nights, today });
    if (!res.ok) {
      setPromoCode("");
      return setPromoMessage(res.error);
    }
    setPromoCode(res.offer.code);
    setPromoInput("");
    setPromoMessage("");
  };

  const removePromo = () => {
    setPromoCode("");
    setPromoMessage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validDates) {
      setError("Check-out must be after check-in.");
      return;
    }
    if (today && checkIn < today) {
      setError("Check-in can’t be in the past.");
      return;
    }
    if (guests < 1 || guests > room.capacity) {
      setError(`This room fits 1–${room.capacity} guests.`);
      return;
    }
    if (!name.trim() || !email.trim()) {
      setError("Please enter your name and email.");
      return;
    }
    setError("");
    const code = generateConfirmationCode();
    setConfirmation(code);
    addBooking({
      id: generateId(),
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelImage: hotel.images[0],
      roomId: room.id,
      roomName: room.name,
      checkIn,
      checkOut,
      guests,
      totalPrice: total,
      status: "upcoming",
      confirmationCode: code,
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-6 dark:bg-emerald-950">
          <Check className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold">Booking confirmed!</h1>
        <p className="text-slate-500 mt-2">
          You’re all set at <strong className="text-slate-900 dark:text-slate-100">{hotel.name}</strong>. A confirmation was sent to {email}.
        </p>
        <Card className="mt-8 text-left">
          <CardContent className="p-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Confirmation</span>
              <span className="font-mono font-semibold">{confirmation}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Room</span>
              <span>{room.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Dates</span>
              <span>
                {formatDate(checkIn)} → {formatDate(checkOut)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Guests</span>
              <span>{guests}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-semibold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </CardContent>
        </Card>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/trips">
            <Button>View my trips</Button>
          </Link>
          <Link href="/concierge">
            <Button variant="outline">Talk to concierge</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href={`/hotel/${hotel.slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to hotel
      </Link>

      <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-8">Complete your booking</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6" noValidate>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your stay</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="checkin" className="text-sm font-medium flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" /> Check-in
                  </label>
                  <Input
                    id="checkin"
                    type="date"
                    value={checkIn}
                    min={today}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="checkout" className="text-sm font-medium flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" /> Check-out
                  </label>
                  <Input
                    id="checkout"
                    type="date"
                    value={checkOut}
                    min={checkIn || today}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="guests" className="text-sm font-medium flex items-center gap-1.5">
                  <Users className="h-4 w-4" /> Guests <span className="text-slate-400 font-normal">(max {room.capacity})</span>
                </label>
                <Input
                  id="guests"
                  type="number"
                  min={1}
                  max={room.capacity}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Guest details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-sm font-medium">Full name</label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@email.com"
                  autoComplete="email"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full sm:w-auto">
            Confirm booking · {formatPrice(total)}
          </Button>
        </form>

        <div className="lg:col-span-2">
          <Card className="sticky top-24">
            <CardContent className="p-5 space-y-4">
              <div className="flex gap-3">
                <SafeImage
                  src={hotel.images[0]}
                  alt={hotel.name}
                  className="h-20 w-24 object-cover rounded-xl shrink-0"
                />
                <div>
                  <p className="font-semibold text-sm leading-snug">{hotel.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{room.name}</p>
                  <p className="text-xs text-slate-500">
                    {hotel.location.city}, {hotel.location.country}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {formatPrice(room.pricePerNight)} × {nights} night{nights > 1 ? "s" : ""}
                  </span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && promo && promo.ok && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Promo {promo.offer.code} (−{promo.offer.percent}%)</span>
                    <span>−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Service fee</span>
                  <span>{formatPrice(serviceFee)}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <label htmlFor="promo" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                  <BadgePercent className="h-4 w-4 text-teal-600" /> Promo code
                </label>
                {promoCode && promo?.ok ? (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <span className="font-mono font-semibold">{promoCode}</span>
                    <button type="button" onClick={removePromo} aria-label="Remove promo code">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      id="promo"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyPromo();
                        }
                      }}
                      placeholder="WELCOME10"
                      className="h-10 font-mono"
                    />
                    <Button type="button" variant="outline" className="h-10" onClick={applyPromo}>
                      Apply
                    </Button>
                  </div>
                )}
                {promo && !promo.ok && (
                  <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {promo.error} Remove it or adjust your dates.
                  </p>
                )}
                {promoMessage && (
                  <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {promoMessage}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-slate-500">
                  <Link href="/offers" className="text-teal-600 hover:underline">
                    See available offers
                  </Link>
                </p>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-teal-600" /> Free cancellation from My Trips
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading booking…</div>}>
        <BookingContent />
      </Suspense>
    </RequireAuth>
  );
}
