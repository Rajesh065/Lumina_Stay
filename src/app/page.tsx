"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Star,
  Leaf,
  ArrowRight,
  Sparkles,
  Wifi,
  Coffee,
  Waves,
  Building2,
  Gem,
  Trees,
  Briefcase,
  Palmtree,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import { hotels, getFeaturedHotels } from "@/data/mock";
import { formatPrice, getCategoryLabel } from "@/lib/utils";

const categoryTiles = [
  { value: "boutique", label: "Boutique", icon: Gem, tone: "from-fuchsia-500 to-pink-600" },
  { value: "eco", label: "Eco-Friendly", icon: Trees, tone: "from-emerald-500 to-teal-600" },
  { value: "luxury", label: "Luxury", icon: ShieldCheck, tone: "from-amber-500 to-orange-600" },
  { value: "urban", label: "Urban", icon: Building2, tone: "from-sky-500 to-indigo-600" },
  { value: "business", label: "Business", icon: Briefcase, tone: "from-slate-500 to-slate-700" },
  { value: "resort", label: "Resort", icon: Palmtree, tone: "from-cyan-500 to-blue-600" },
];

const destinations = ["Lisbon", "Tokyo", "Tulum", "Reykjavík", "New York", "Singapore", "Marrakech", "Vancouver"];

export default function DiscoverPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const featured = getFeaturedHotels();
  const avgEco = Math.round(hotels.reduce((a, h) => a + h.sustainabilityScore, 0) / hotels.length);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/hotels?q=${encodeURIComponent(q)}` : "/hotels");
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-950 via-teal-800 to-cyan-800 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=60')] bg-cover bg-center opacity-25" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium mb-6 backdrop-blur ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered stays for the present generation
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Stay somewhere that{" "}
              <span className="bg-gradient-to-r from-teal-200 to-cyan-300 bg-clip-text text-transparent">
                feels like you
              </span>
            </h1>
            <p className="mt-5 text-lg text-teal-50/90 max-w-xl">
              Discover design-forward hotels with real sustainability scores, seamless digital experiences, and a concierge that actually helps.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl"
              role="search"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="City, hotel, or vibe…"
                  aria-label="Search stays"
                  className="pl-12 h-12 bg-white text-slate-900 border-0 shadow-xl dark:bg-white dark:text-slate-900"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="px-8 bg-white text-teal-800 hover:bg-teal-50 shadow-xl"
              >
                Search stays
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-teal-50/90">
              <span className="flex items-center gap-1.5"><Leaf className="h-4 w-4" /> Sustainability scored</span>
              <span className="flex items-center gap-1.5"><Wifi className="h-4 w-4" /> Remote-work ready</span>
              <span className="flex items-center gap-1.5"><Coffee className="h-4 w-4" /> Local experiences</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { v: `${hotels.length}`, l: "Curated hotels" },
            { v: `${destinations.length}`, l: "Destinations" },
            { v: `${avgEco}/100`, l: "Avg. eco score" },
            { v: "24/7", l: "AI concierge" },
          ].map((s) => (
            <div key={s.l}>
              <p className="text-2xl font-bold text-teal-700 dark:text-teal-300">{s.v}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Featured stays</h2>
            <p className="text-slate-500 mt-1">Hand-picked for design, values, and guest experience</p>
          </div>
          <Link href="/hotels" className="hidden sm:flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((hotel) => (
            <Link key={hotel.id} href={`/hotel/${hotel.slug}`} className="group block h-full">
              <Card className="overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={hotel.images[0]}
                    alt={hotel.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-slate-800 shadow-sm">
                      <Leaf className="h-3 w-3 text-emerald-600" />
                      {hotel.sustainabilityScore}
                    </span>
                  </div>
                </div>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-teal-600 uppercase tracking-wide">
                      {getCategoryLabel(hotel.category)}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-medium">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {hotel.rating}
                    </span>
                  </div>
                  <h3 className="font-semibold leading-snug group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                    {hotel.name}
                  </h3>
                  <p className="text-sm text-slate-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {hotel.location.city}, {hotel.location.country}
                  </p>
                  <p className="text-sm font-semibold pt-1">
                    from {formatPrice(hotel.priceFrom)}
                    <span className="font-normal text-slate-500"> / night</span>
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        <Link href="/hotels" className="sm:hidden mt-6 flex items-center justify-center gap-1 text-sm font-medium text-teal-600">
          View all stays <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Browse by category */}
      <section className="bg-slate-100/70 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">Browse by style</h2>
          <p className="text-slate-500 mb-8">Find the kind of stay that fits your trip</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoryTiles.map((c) => {
              const Icon = c.icon;
              const count = hotels.filter((h) => h.category === c.value).length;
              return (
                <Link
                  key={c.value}
                  href={`/hotels?category=${c.value}`}
                  className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${c.tone} text-white shadow-sm group-hover:scale-110 transition-transform`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-semibold text-sm">{c.label}</p>
                  <p className="text-xs text-slate-500">{count} {count === 1 ? "stay" : "stays"}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950">
                <Leaf className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg">Real sustainability scores</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Every property is scored on energy, waste, water, and community impact — not just marketing claims.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg">AI concierge that knows context</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Ask for late checkout, a quiet room for deep work, or a local dinner recommendation — it already understands your stay.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950">
                <Waves className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg">Designed for how we travel now</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Contactless check-in, strong WiFi, workspace options, and experiences that respect both locals and the planet.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Destinations strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">Popular destinations</h2>
          <Link href="/destinations" className="text-sm font-medium text-teal-600 hover:text-teal-700">
            View all →
          </Link>
        </div>
        <div className="flex flex-wrap gap-3">
          {destinations.map((city) => (
            <Link
              key={city}
              href={`/hotels?q=${encodeURIComponent(city)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-teal-950"
            >
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              {city}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-3xl bg-gradient-to-br from-teal-700 to-cyan-700 text-white p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Not sure where to go?</h2>
            <p className="mt-2 text-teal-50/90 max-w-lg">
              Tell our AI concierge your budget, vibe, and travel dates — it will shortlist stays in seconds.
            </p>
          </div>
          <Link href="/concierge" className="shrink-0">
            <Button size="lg" className="bg-white text-teal-800 hover:bg-teal-50">
              <Sparkles className="h-5 w-5" /> Ask the concierge
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
