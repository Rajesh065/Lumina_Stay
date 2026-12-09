"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, MapPin, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import { hotels } from "@/data/mock";
import { formatPrice } from "@/lib/utils";

type SortKey = "name" | "price" | "rating";

const places = Object.values(
  hotels.reduce<
    Record<string, { city: string; country: string; image: string; count: number; minPrice: number; ratingSum: number }>
  >((acc, h) => {
    const key = h.location.city;
    const cur = acc[key];
    acc[key] = {
      city: h.location.city,
      country: h.location.country,
      image: cur?.image ?? h.images[0],
      count: (cur?.count ?? 0) + 1,
      minPrice: Math.min(cur?.minPrice ?? Infinity, h.priceFrom),
      ratingSum: (cur?.ratingSum ?? 0) + h.rating,
    };
    return acc;
  }, {})
).map((p) => ({ ...p, rating: p.ratingSum / p.count }));

export default function DestinationsPage() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = places.filter((p) => !q || p.city.toLowerCase().includes(q) || p.country.toLowerCase().includes(q));
    return [...filtered].sort((a, b) =>
      sort === "price" ? a.minPrice - b.minPrice : sort === "rating" ? b.rating - a.rating : a.city.localeCompare(b.city)
    );
  }, [query, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Destinations</h1>
        <p className="text-slate-500 mt-1">{places.length} cities with thoughtfully designed stays</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city or country…"
            aria-label="Search destinations"
            className="pl-12"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort destinations"
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-950"
        >
          <option value="name">A–Z</option>
          <option value="price">Lowest price</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {list.length === 0 ? (
        <p className="py-16 text-center text-slate-500">No destinations match “{query}”.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <Link key={p.city} href={`/hotels?q=${encodeURIComponent(p.city)}`} className="group block">
              <Card className="overflow-hidden transition-all hover:shadow-lg hover:border-teal-200 dark:hover:border-teal-900">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={p.image}
                    alt={p.city}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <p className="text-lg font-semibold leading-tight">{p.city}</p>
                    <p className="flex items-center gap-1 text-xs text-white/80">
                      <MapPin className="h-3 w-3" /> {p.country}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 text-sm">
                  <span className="text-slate-500">
                    {p.count} stay{p.count > 1 ? "s" : ""} · from{" "}
                    <strong className="text-slate-900 dark:text-slate-100">{formatPrice(p.minPrice)}</strong>
                  </span>
                  <span className="flex items-center gap-1 font-medium">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {p.rating.toFixed(1)}
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
