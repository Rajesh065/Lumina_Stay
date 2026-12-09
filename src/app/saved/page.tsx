"use client";

import Link from "next/link";
import { Heart, MapPin, Star, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import { RequireAuth } from "@/components/auth/require-auth";
import { HeartButton } from "@/components/hotels/heart-button";
import { useFavorites } from "@/hooks/use-favorites";
import { hotels } from "@/data/mock";
import { formatPrice, getCategoryLabel } from "@/lib/utils";

function SavedContent() {
  const { favorites } = useFavorites();
  const saved = favorites.map((slug) => hotels.find((h) => h.slug === slug)).filter((h) => !!h);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Saved stays</h1>
          <p className="text-slate-500 mt-1">
            {saved.length} saved stay{saved.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/hotels">
          <Button variant="outline">Find more stays</Button>
        </Link>
      </div>

      {saved.length === 0 ? (
        <div className="py-20 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-950/40">
            <Heart className="h-7 w-7" />
          </div>
          <p className="text-lg font-medium">Nothing saved yet</p>
          <p className="mt-1 text-sm text-slate-500">Tap the heart on any hotel to keep it here for later.</p>
          <Link href="/hotels">
            <Button className="mt-6">Explore hotels</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((hotel) =>
            hotel ? (
              <Link key={hotel.id} href={`/hotel/${hotel.slug}`} className="group block">
                <Card className="overflow-hidden transition-all hover:shadow-lg hover:border-teal-200 dark:hover:border-teal-900">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={hotel.images[0]}
                      alt={hotel.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <HeartButton slug={hotel.slug} className="absolute right-3 top-3" />
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-medium uppercase tracking-wide text-teal-600">
                          {getCategoryLabel(hotel.category)}
                        </span>
                        <h2 className="font-semibold">{hotel.name}</h2>
                      </div>
                      <span className="flex items-center gap-1 text-sm font-medium">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {hotel.rating}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {hotel.location.city}, {hotel.location.country}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <p className="font-semibold">
                        {formatPrice(hotel.priceFrom)}
                        <span className="text-sm font-normal text-slate-500"> / night</span>
                      </p>
                      <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        <Leaf className="h-3 w-3" /> {hotel.sustainabilityScore}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}

export default function SavedPage() {
  return (
    <RequireAuth>
      <SavedContent />
    </RequireAuth>
  );
}
