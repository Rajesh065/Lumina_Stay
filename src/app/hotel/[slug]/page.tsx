"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Star,
  Leaf,
  Wifi,
  Waves,
  Dumbbell,
  Utensils,
  Wine,
  Car,
  Zap,
  Laptop,
  Dog,
  Sun,
  Plane,
  ArrowLeft,
  Check,
  Users,
  Maximize,
  Flower2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import { HeartButton } from "@/components/hotels/heart-button";
import { getHotelBySlug, reviews } from "@/data/mock";
import {
  formatPrice,
  getCategoryLabel,
  getAmenityLabel,
  getSustainabilityLabel,
  nightsBetween,
  toISODate,
  addDays,
  cn,
} from "@/lib/utils";
import type { Amenity } from "@/types";

const amenityIcons: Partial<Record<Amenity, React.ReactNode>> = {
  wifi: <Wifi className="h-4 w-4" />,
  pool: <Waves className="h-4 w-4" />,
  spa: <Sun className="h-4 w-4" />,
  gym: <Dumbbell className="h-4 w-4" />,
  restaurant: <Utensils className="h-4 w-4" />,
  bar: <Wine className="h-4 w-4" />,
  parking: <Car className="h-4 w-4" />,
  ev_charging: <Zap className="h-4 w-4" />,
  workspace: <Laptop className="h-4 w-4" />,
  pet_friendly: <Dog className="h-4 w-4" />,
  sustainable: <Leaf className="h-4 w-4" />,
  rooftop: <Sun className="h-4 w-4" />,
  beach_access: <Waves className="h-4 w-4" />,
  airport_shuttle: <Plane className="h-4 w-4" />,
  yoga: <Flower2 className="h-4 w-4" />,
};

export default function HotelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const hotel = getHotelBySlug(slug);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(
    hotel?.rooms[0]?.id ?? null
  );
  const [activeImage, setActiveImage] = useState(0);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [today, setToday] = useState("");

  useEffect(() => {
    const now = new Date();
    setToday(toISODate(now));
    setCheckIn(toISODate(addDays(now, 14)));
    setCheckOut(toISODate(addDays(now, 18)));
  }, []);

  if (!hotel) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Hotel not found</h1>
        <p className="text-slate-500 mt-2">This property may have been removed.</p>
        <Link href="/hotels">
          <Button className="mt-6">Back to hotels</Button>
        </Link>
      </div>
    );
  }

  const hotelReviews = reviews.filter((r) => r.hotelId === hotel.id);
  const selectedRoom = hotel.rooms.find((r) => r.id === selectedRoomId) || hotel.rooms[0];
  const validDates = !!checkIn && !!checkOut && checkOut > checkIn;
  const nights = validDates ? nightsBetween(checkIn, checkOut) : 1;

  return (
    <div>
      {/* Gallery */}
      <div className="relative bg-slate-900">
        <div className="mx-auto max-w-7xl">
          <div className="aspect-[16/9] sm:aspect-[21/9] md:aspect-[3/1] relative overflow-hidden">
            <SafeImage
              src={hotel.images[activeImage] || hotel.images[0]}
              alt={hotel.name}
              className="object-cover w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 sm:left-6 right-4 flex items-end justify-between gap-4">
              <div className="text-white">
                <p className="text-xs uppercase tracking-wider text-white/80">
                  {hotel.location.city}, {hotel.location.country}
                </p>
                <p className="text-xl sm:text-2xl font-semibold">{hotel.name}</p>
              </div>
              {hotel.images.length > 1 && (
                <div className="flex gap-2">
                  {hotel.images.map((img, i) => (
                    <button
                      key={img}
                      onClick={() => setActiveImage(i)}
                      aria-label={`Show photo ${i + 1}`}
                      className={cn(
                        "h-12 w-16 sm:h-14 sm:w-20 overflow-hidden rounded-lg ring-2 transition-all",
                        activeImage === i ? "ring-white" : "ring-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <SafeImage src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/hotels"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to hotels
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="text-xs font-medium text-teal-600 uppercase tracking-wide">
                  {getCategoryLabel(hotel.category)}
                </span>
                <span className="flex items-center gap-1 text-sm font-medium">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {hotel.rating}
                  <span className="text-slate-400 font-normal">
                    ({hotel.reviewCount} reviews)
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <Leaf className="h-3 w-3" />
                  {hotel.sustainabilityScore} · {getSustainabilityLabel(hotel.sustainabilityScore)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{hotel.name}</h1>
                <HeartButton slug={hotel.slug} variant="pill" />
              </div>
              <p className="text-slate-500 mt-2 flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {hotel.location.address}, {hotel.location.city}, {hotel.location.country}
              </p>
            </div>

            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{hotel.description}</p>

            {/* Highlights */}
            <div>
              <h2 className="text-lg font-semibold mb-3">Highlights</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {hotel.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="text-lg font-semibold mb-3">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {hotel.amenities.map((a) => (
                  <div
                    key={a}
                    className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"
                  >
                    <span className="text-teal-600">{amenityIcons[a]}</span>
                    {getAmenityLabel(a)}
                  </div>
                ))}
              </div>
            </div>

            {/* Rooms */}
            <div>
              <h2 className="text-lg font-semibold mb-4">Choose your room</h2>
              <div className="space-y-4">
                {hotel.rooms.map((room) => (
                  <Card
                    key={room.id}
                    className={cn(
                      "cursor-pointer transition-all",
                      selectedRoomId === room.id
                        ? "ring-2 ring-teal-500 border-teal-500"
                        : "hover:border-slate-300"
                    )}
                    onClick={() => setSelectedRoomId(room.id)}
                  >
                    <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
                      <SafeImage
                        src={room.images[0]}
                        alt={room.name}
                        className="w-full sm:w-36 h-28 object-cover rounded-xl"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold">{room.name}</h3>
                          <p className="font-semibold text-teal-700 whitespace-nowrap">
                            {formatPrice(room.pricePerNight)}
                            <span className="text-xs font-normal text-slate-500"> /night</span>
                          </p>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">{room.description}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> {room.capacity} guests
                          </span>
                          <span className="flex items-center gap-1">
                            <Maximize className="h-3.5 w-3.5" /> {room.sizeSqm} m²
                          </span>
                          <span>{room.bedType}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Reviews */}
            {hotelReviews.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">Guest reviews</h2>
                <div className="space-y-4">
                  {hotelReviews.map((rev) => (
                    <Card key={rev.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <SafeImage
                            src={rev.userAvatar}
                            alt={rev.userName}
                            className="h-9 w-9 rounded-full bg-slate-200"
                          />
                          <div>
                            <p className="font-medium text-sm">{rev.userName}</p>
                            <p className="text-xs text-slate-400">
                              {rev.stayType} · {rev.date}
                            </p>
                          </div>
                          <div className="ml-auto flex items-center gap-0.5">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                              />
                            ))}
                          </div>
                        </div>
                        <p className="font-medium text-sm">{rev.title}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{rev.comment}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-lg">
              <CardContent className="p-6 space-y-5">
                <div>
                  <p className="text-2xl font-bold">
                    {formatPrice(selectedRoom?.pricePerNight || hotel.priceFrom)}
                    <span className="text-base font-normal text-slate-500"> / night</span>
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {selectedRoom?.name}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="ci" className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Check-in
                    </label>
                    <Input
                      id="ci"
                      type="date"
                      value={checkIn}
                      min={today}
                      onChange={(e) => {
                        setCheckIn(e.target.value);
                        if (checkOut <= e.target.value && e.target.value) {
                          setCheckOut(toISODate(addDays(new Date(e.target.value), 1)));
                        }
                      }}
                      className="h-10 px-3 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="co" className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Check-out
                    </label>
                    <Input
                      id="co"
                      type="date"
                      value={checkOut}
                      min={checkIn || today}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="h-10 px-3 text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="guests" className="text-xs font-medium text-slate-500 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> Guests (max {selectedRoom?.capacity})
                  </label>
                  <Input
                    id="guests"
                    type="number"
                    min={1}
                    max={selectedRoom?.capacity}
                    value={guests}
                    onChange={(e) =>
                      setGuests(Math.min(selectedRoom?.capacity ?? 1, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="h-10 px-3"
                  />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Check-in time</span>
                    <span className="font-medium">{hotel.checkInTime}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Check-out time</span>
                    <span className="font-medium">{hotel.checkOutTime}</span>
                  </div>
                  {validDates && (
                    <div className="flex justify-between py-2 font-semibold">
                      <span>
                        {nights} night{nights > 1 ? "s" : ""}
                      </span>
                      <span>{formatPrice((selectedRoom?.pricePerNight || hotel.priceFrom) * nights)}</span>
                    </div>
                  )}
                </div>

                <Link
                  href={`/booking?hotel=${hotel.slug}&room=${selectedRoom?.id}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${Math.min(guests, selectedRoom?.capacity ?? guests)}`}
                  className="block"
                >
                  <Button className="w-full" size="lg">
                    Reserve this room
                  </Button>
                </Link>

                <p className="text-xs text-center text-slate-400">
                  You won’t be charged yet. Free cancellation available on most rates.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
