"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, MapPin, Star, Leaf, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import { HeartButton } from "@/components/hotels/heart-button";
import { useAuth } from "@/hooks/use-auth";
import { hotels } from "@/data/mock";
import { formatPrice, getCategoryLabel, cn } from "@/lib/utils";
import type { Hotel, HotelCategory } from "@/types";
import type { UserSettings } from "@/lib/auth";

const categories: { value: HotelCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "boutique", label: "Boutique" },
  { value: "eco", label: "Eco" },
  { value: "luxury", label: "Luxury" },
  { value: "urban", label: "Urban" },
  { value: "business", label: "Business" },
  { value: "resort", label: "Resort" },
];

type SortKey = "recommended" | "price-asc" | "price-desc" | "rating" | "eco";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "eco", label: "Most sustainable" },
];

const maxPriceAll = Math.ceil(Math.max(...hotels.map((h) => h.priceFrom)) / 50) * 50;

function isCategory(v: string | null): v is HotelCategory {
  return !!v && categories.some((c) => c.value === v && v !== "all");
}

const pill = (active: boolean) =>
  cn(
    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
    active
      ? "bg-teal-600 text-white shadow-sm"
      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
  );

/** How well a hotel matches the signed-in guest's saved travel preferences. */
function preferenceScore(h: Hotel, s: UserSettings | undefined): number {
  if (!s) return 0;
  let score = 0;
  if (s.ecoPref && h.sustainabilityScore >= 85) score += 2;
  if (s.workReady && h.amenities.includes("workspace")) score += 1.5;
  if (s.petFriendly && h.amenities.includes("pet_friendly")) score += 1.5;
  if (s.categories.includes(h.category)) score += 2;
  if (h.priceFrom <= s.budgetMax) score += 1;
  return score;
}

function HotelsContent() {
  const { user } = useAuth();
  const settings = user?.settings;
  const searchParams = useSearchParams();
  const urlQ = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category");
  const urlEco = searchParams.get("eco") === "1";

  const [query, setQuery] = useState(urlQ);
  const [category, setCategory] = useState<HotelCategory | "all">(isCategory(urlCategory) ? urlCategory : "all");
  const [minRating, setMinRating] = useState(0);
  const [ecoOnly, setEcoOnly] = useState(urlEco);
  const [maxPrice, setMaxPrice] = useState(maxPriceAll);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [showFilters, setShowFilters] = useState(false);

  // Keep filters in sync when the URL changes (e.g. clicking a destination chip)
  useEffect(() => setQuery(urlQ), [urlQ]);
  useEffect(() => setCategory(isCategory(urlCategory) ? urlCategory : "all"), [urlCategory]);
  useEffect(() => setEcoOnly(urlEco), [urlEco]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    const list = hotels.filter((h) => {
      const matchesQuery =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.location.city.toLowerCase().includes(q) ||
        h.location.country.toLowerCase().includes(q) ||
        h.tags.some((t) => t.toLowerCase().includes(q)) ||
        h.shortDescription.toLowerCase().includes(q);
      const matchesCategory = category === "all" || h.category === category;
      const matchesRating = h.rating >= minRating;
      const matchesEco = !ecoOnly || h.sustainabilityScore >= 85;
      const matchesPrice = h.priceFrom <= maxPrice;
      return matchesQuery && matchesCategory && matchesRating && matchesEco && matchesPrice;
    });
    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.priceFrom - b.priceFrom);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.priceFrom - a.priceFrom);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "eco":
        sorted.sort((a, b) => b.sustainabilityScore - a.sustainabilityScore);
        break;
      default:
        sorted.sort(
          (a, b) =>
            preferenceScore(b, settings) + Number(!!b.featured) - (preferenceScore(a, settings) + Number(!!a.featured))
        );
    }
    return sorted;
  }, [query, category, minRating, ecoOnly, maxPrice, sort, settings]);

  const hasFilters = category !== "all" || minRating > 0 || ecoOnly || !!query || maxPrice < maxPriceAll;

  const clearAll = () => {
    setCategory("all");
    setMinRating(0);
    setEcoOnly(false);
    setQuery("");
    setMaxPrice(maxPriceAll);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Explore hotels</h1>
        <p className="text-slate-500 mt-1">
          {filtered.length} stay{filtered.length !== 1 ? "s" : ""} available
          {settings && sort === "recommended" && (
            <span className="text-teal-600">
              {" "}· sorted for your preferences (<Link href="/profile#preferences" className="underline">edit</Link>)
            </span>
          )}
        </p>
      </div>

      {/* Search + sort bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, hotel, or vibe…"
            aria-label="Search hotels"
            className="pl-12"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort hotels"
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-950"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="lg:hidden">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className={cn("lg:w-64 shrink-0 space-y-6", showFilters ? "block" : "hidden lg:block")}>
          <div>
            <h3 className="text-sm font-semibold mb-3">Category</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c.value} onClick={() => setCategory(c.value)} className={pill(category === c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Minimum rating</h3>
            <div className="flex flex-wrap gap-2">
              {[0, 4, 4.5, 4.8].map((r) => (
                <button key={r} onClick={() => setMinRating(r)} className={pill(minRating === r)}>
                  {r === 0 ? "Any" : `${r}+`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3 flex justify-between">
              <span>Max price / night</span>
              <span className="text-teal-600">{formatPrice(maxPrice)}</span>
            </h3>
            <input
              type="range"
              min={50}
              max={maxPriceAll}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="Maximum price per night"
              className="w-full accent-teal-600"
            />
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={ecoOnly}
                onChange={(e) => setEcoOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-teal-600"
              />
              <span className="text-sm font-medium flex items-center gap-1.5">
                <Leaf className="h-4 w-4 text-emerald-600" />
                High sustainability only
              </span>
            </label>
          </div>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <X className="h-4 w-4" /> Clear all
            </Button>
          )}
        </aside>

        {/* Results */}
        <div className="flex-1 space-y-5 min-w-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="text-lg font-medium">No hotels match your filters</p>
              <p className="text-sm mt-1">Try adjusting your search or filters</p>
              <Button variant="outline" className="mt-4" onClick={clearAll}>
                Clear filters
              </Button>
            </div>
          ) : (
            filtered.map((hotel) => (
              <Link key={hotel.id} href={`/hotel/${hotel.slug}`} className="group block">
                <Card className="overflow-hidden hover:shadow-lg hover:border-teal-200 dark:hover:border-teal-900 transition-all">
                  <div className="flex flex-col sm:flex-row">
                    <div className="sm:w-64 md:w-72 shrink-0 aspect-[4/3] sm:aspect-auto relative overflow-hidden">
                      <SafeImage
                        src={hotel.images[0]}
                        alt={hotel.name}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                      <HeartButton slug={hotel.slug} className="absolute top-3 right-3 z-10" />
                      {hotel.featured && (
                        <span className="absolute top-3 left-3 rounded-full bg-teal-600 px-2.5 py-1 text-[11px] font-medium text-white shadow">
                          Featured
                        </span>
                      )}
                    </div>
                    <CardContent className="flex-1 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-xs font-medium text-teal-600 uppercase tracking-wide">
                              {getCategoryLabel(hotel.category)}
                            </span>
                            <h2 className="text-lg font-semibold mt-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                              {hotel.name}
                            </h2>
                          </div>
                          <div className="flex items-center gap-1 text-sm font-medium shrink-0">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                            {hotel.rating}
                            <span className="text-slate-400 font-normal">({hotel.reviewCount})</span>
                          </div>
                        </div>
                        <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {hotel.location.neighborhood ? `${hotel.location.neighborhood}, ` : ""}
                          {hotel.location.city}, {hotel.location.country}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                          {hotel.shortDescription}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {hotel.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                            <Leaf className="h-3 w-3" />
                            {hotel.sustainabilityScore}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-end justify-between mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-lg font-semibold">
                          {formatPrice(hotel.priceFrom)}
                          <span className="text-sm font-normal text-slate-500"> / night</span>
                        </p>
                        <span className="text-sm font-medium text-teal-600 group-hover:underline">
                          View details →
                        </span>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function HotelsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading hotels…</div>}>
      <HotelsContent />
    </Suspense>
  );
}
