"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Send, Sparkles, User, Bot, Star, Leaf, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { hotels, getHotelBySlug } from "@/data/mock";
import { useBookings } from "@/hooks/use-bookings";
import { generateId, formatPrice, getEffectiveStatus, cn } from "@/lib/utils";
import type { ChatMessage, Hotel } from "@/types";

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Welcome to Lumina Concierge. I can help you find the perfect stay, check on your bookings, or suggest experiences. What are you looking for?",
  timestamp: "",
};

const suggestions = [
  "Find me an eco-friendly hotel in Lisbon under $250",
  "I need strong WiFi and a desk for remote work",
  "Can I get late checkout on my upcoming stay?",
  "Recommend a quiet luxury stay near Marrakech",
  "What experiences are available in Tulum?",
];

type Reply = { content: string; hotels?: string[] };

function pick(list: Hotel[], n = 3) {
  return list.slice(0, n).map((h) => h.slug);
}

function buildReply(input: string, upcomingTrips: { hotelName: string; code: string; checkIn: string }[]): Reply {
  const text = input.toLowerCase();

  // Budget detection ("under $250", "below 300", "max 200")
  const budgetMatch = text.match(/(?:under|below|less than|max|budget(?: of)?|up to)\s*\$?\s*(\d{2,4})/);
  const budget = budgetMatch ? Number(budgetMatch[1]) : undefined;

  const cityHit = hotels.find(
    (h) =>
      text.includes(h.location.city.toLowerCase()) ||
      text.includes(h.location.country.toLowerCase()) ||
      (h.location.city === "New York" && text.includes("brooklyn"))
  );

  const wantsEco = /eco|sustain|green|carbon|plastic/.test(text);
  const wantsWork = /wifi|wi-fi|work|desk|remote|laptop|business/.test(text);
  const wantsLuxury = /luxur|quiet|private|spa|romantic|premium/.test(text);

  if (/^(hi|hello|hey|good (morning|evening|afternoon))\b/.test(text.trim())) {
    return {
      content:
        "Hello! I can shortlist hotels by city, budget, or vibe — try “eco stay in Lisbon under $250” or “quiet luxury in Marrakech”.",
    };
  }

  if (/late check|early check|checkout|check-out|check out|modify|change my|booking|reservation/.test(text)) {
    if (upcomingTrips.length === 0) {
      return {
        content:
          "I don’t see any upcoming bookings on your account yet. Once you reserve a stay, I can request late checkout, airport transfers, or in-room breakfast for it.",
      };
    }
    const t = upcomingTrips[0];
    return {
      content: `I can help with that. Your next stay is **${t.hotelName}** (confirmation ${t.code}). I’ve noted a late-checkout request until 3 PM — most partner hotels confirm within the hour, for around $45 depending on occupancy. Want me to add an airport transfer too?`,
    };
  }

  if (/experience|activity|activities|things to do|tour|excursion/.test(text)) {
    const h = cityHit;
    if (h) {
      return {
        content: `Around **${h.name}** in ${h.location.city}, guests love: ${h.highlights.slice(0, 3).join(", ")}. I can arrange a curated half-day with a local guide for about $95. Shall I look at dates?`,
        hotels: [h.slug],
      };
    }
    return { content: "Which destination are you thinking about? I can suggest local guides, wellness rituals, and food tours for any of our cities." };
  }

  // Hotel search
  let results = hotels.slice();
  const filters: string[] = [];
  if (cityHit) {
    results = results.filter((h) => h.location.city === cityHit.location.city);
    filters.push(cityHit.location.city);
  }
  if (wantsEco) {
    results = results.filter((h) => h.sustainabilityScore >= 85);
    filters.push("high sustainability");
  }
  if (wantsWork) {
    results = results.filter((h) => h.amenities.includes("workspace") || h.amenities.includes("wifi"));
    filters.push("work-friendly");
  }
  if (wantsLuxury) {
    const lux = results.filter((h) => h.category === "luxury" || h.category === "resort" || h.amenities.includes("spa"));
    if (lux.length) results = lux;
    filters.push("quiet luxury");
  }
  if (budget) {
    results = results.filter((h) => h.priceFrom <= budget);
    filters.push(`under ${formatPrice(budget)}`);
  }

  if (filters.length === 0) {
    const tags = hotels.flatMap((h) => h.tags);
    const tagHit = tags.find((t) => text.includes(t.toLowerCase()));
    if (tagHit) {
      results = hotels.filter((h) => h.tags.includes(tagHit));
      filters.push(tagHit);
    }
  }

  if (filters.length === 0) {
    const top = [...hotels].sort((a, b) => b.rating - a.rating);
    return {
      content:
        "Here are our highest-rated stays right now. Tell me a city, budget, or vibe (eco, work-friendly, luxury) and I’ll narrow it down.",
      hotels: pick(top),
    };
  }

  if (results.length === 0) {
    const fallback = cityHit ? hotels.filter((h) => h.location.city === cityHit.location.city) : [...hotels].sort((a, b) => a.priceFrom - b.priceFrom);
    return {
      content: `I couldn’t find an exact match for ${filters.join(" + ")}. These are the closest options — I can also relax the budget or style if you’d like.`,
      hotels: pick(fallback),
    };
  }

  const first = results[0];
  return {
    content: `I found ${results.length} stay${results.length > 1 ? "s" : ""} for ${filters.join(" + ")}. My top pick is **${first.name}** in ${first.location.city} — ${first.shortDescription} From ${formatPrice(first.priceFrom)} a night.`,
    hotels: pick(results),
  };
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <strong key={i} className="font-semibold">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

export default function ConciergePage() {
  const { bookings } = useBookings();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const send = (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isTyping) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const upcoming = bookings
      .filter((b) => ["upcoming", "active"].includes(getEffectiveStatus(b.status, b.checkIn, b.checkOut)))
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
      .map((b) => ({ hotelName: b.hotelName, code: b.confirmationCode, checkIn: b.checkIn }));

    timer.current = setTimeout(() => {
      const reply = buildReply(content, upcoming);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: reply.content,
          hotels: reply.hotels,
          timestamp: new Date().toISOString(),
        },
      ]);
      setIsTyping(false);
    }, 900);
  };

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    setIsTyping(false);
    setMessages([WELCOME]);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-semibold">Lumina Concierge</h1>
              <p className="text-xs text-emerald-600 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online · AI assistant for stays &amp; experiences
              </p>
            </div>
          </div>
          {messages.length > 1 && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="h-4 w-4" /> New chat
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-3xl space-y-5">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex gap-3", msg.role === "user" && "flex-row-reverse")}>
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  msg.role === "user" ? "bg-teal-600 text-white" : "bg-slate-200 dark:bg-slate-700"
                )}
              >
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div className={cn("max-w-[85%] space-y-3", msg.role === "user" && "flex flex-col items-end")}>
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                    msg.role === "user"
                      ? "bg-teal-600 text-white rounded-tr-sm"
                      : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-tl-sm"
                  )}
                >
                  <RichText text={msg.content} />
                </div>
                {msg.hotels && msg.hotels.length > 0 && (
                  <div className="grid gap-2 w-full">
                    {msg.hotels.map((slug) => {
                      const h = getHotelBySlug(slug);
                      if (!h) return null;
                      return (
                        <Link
                          key={slug}
                          href={`/hotel/${slug}`}
                          className="flex gap-3 rounded-xl border border-slate-200 bg-white p-2.5 hover:border-teal-300 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
                        >
                          <SafeImage src={h.images[0]} alt={h.name} className="h-16 w-20 rounded-lg object-cover shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate">{h.name}</p>
                            <p className="text-xs text-slate-500">
                              {h.location.city}, {h.location.country}
                            </p>
                            <div className="mt-1 flex items-center gap-3 text-xs">
                              <span className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                {h.rating}
                              </span>
                              <span className="flex items-center gap-1 text-emerald-600">
                                <Leaf className="h-3 w-3" />
                                {h.sustainabilityScore}
                              </span>
                              <span className="ml-auto font-semibold">{formatPrice(h.priceFrom)}</span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex gap-1" aria-label="Concierge is typing">
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          {messages.length <= 1 && (
            <div className="pt-4">
              <p className="text-xs text-slate-400 mb-3">Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left text-sm px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-teal-50 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4"
      >
        <div className="mx-auto max-w-3xl flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about hotels, bookings, or experiences…"
            aria-label="Message the concierge"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-slate-700 dark:bg-slate-900"
          />
          <Button
            type="submit"
            disabled={!input.trim() || isTyping}
            size="icon"
            aria-label="Send message"
            className="h-12 w-12 rounded-xl shrink-0"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
