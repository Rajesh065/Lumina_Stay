"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgePercent, Check, Clock, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { offers, type OfferTag } from "@/data/offers";
import { formatDate, cn } from "@/lib/utils";

const filters: ("All" | OfferTag)[] = ["All", "Members", "Long stay", "Eco", "Seasonal", "City"];

export default function OffersPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [copied, setCopied] = useState<string | null>(null);

  const list = offers.filter((o) => filter === "All" || o.tag === filter);

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard API unavailable (e.g. insecure context): fall back to a hidden textarea
      const ta = document.createElement("textarea");
      ta.value = code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {}
      document.body.removeChild(ta);
    }
    setCopied(code);
    setTimeout(() => setCopied((c) => (c === code ? null : c)), 2000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Offers &amp; promo codes</h1>
        <p className="text-slate-500 mt-1">
          Copy a code, then paste it in the promo field when you book. Discounts are applied to your room total.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Offer type">
        {filters.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
              filter === f
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {list.map((o) => (
          <Card key={o.code} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-4 text-white">
                <div className="flex items-center gap-2">
                  <BadgePercent className="h-5 w-5" />
                  <span className="text-2xl font-bold">{o.percent}% off</span>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium">{o.tag}</span>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h2 className="font-semibold">{o.title}</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{o.description}</p>
                </div>
                <ul className="text-xs text-slate-500 space-y-1">
                  <li className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Book by {formatDate(o.validUntil)}
                  </li>
                  <li>
                    Minimum {o.minNights} night{o.minNights > 1 ? "s" : ""}
                    {o.categories ? ` · ${o.categories.join(", ")} hotels` : " · all hotels"}
                  </li>
                </ul>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copy(o.code)}
                    aria-label={`Copy code ${o.code}`}
                    className="flex flex-1 items-center justify-between rounded-xl border border-dashed border-teal-300 bg-teal-50 px-4 py-2.5 font-mono text-sm font-semibold text-teal-700 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
                  >
                    {o.code}
                    {copied === o.code ? (
                      <span className="flex items-center gap-1 text-xs font-sans font-medium">
                        <Check className="h-4 w-4" /> Copied
                      </span>
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <Link href={o.href}>
                    <Button variant="outline">Browse stays</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
