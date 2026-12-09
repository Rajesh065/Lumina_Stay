"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ChevronDown, MessageCircle, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { supportStore } from "@/lib/user-data";
import { generateId, cn } from "@/lib/utils";

const faqs = [
  { topic: "Booking", q: "How do I change or cancel a booking?", a: "Open My Trips, find the reservation and choose Cancel. Cancellation is free for upcoming stays. To change dates, cancel and rebook, or ask the AI Concierge for help." },
  { topic: "Booking", q: "How do I use a promo code?", a: "Pick a hotel and room, then paste your code into the Promo code box on the booking page and press Apply. The discount shows up in your price summary. Codes are listed on the Offers page." },
  { topic: "Booking", q: "Do I need an account to book?", a: "Yes. A free account lets us keep your trips, saved stays and preferences together. You’ll be asked to sign in or sign up before you confirm a booking." },
  { topic: "Payments", q: "Which payment methods can I save?", a: "You can add Visa, Mastercard, American Express and Discover cards in Profile → Payments. Only the last four digits are kept in this demo, never the full number or CVC." },
  { topic: "Payments", q: "When am I charged?", a: "In this demo no real payment is taken. In a live setup you’d be charged at booking or at check-in depending on the hotel’s policy." },
  { topic: "Account", q: "How do I change my password?", a: "Go to Profile → Security → Change password. If you’ve forgotten it, use Forgot password on the sign-in page." },
  { topic: "Account", q: "How do I delete my account?", a: "Profile → Security → Delete account. This removes your saved stays, trips and settings from this browser permanently." },
  { topic: "Sustainability", q: "What does the sustainability score mean?", a: "It’s a 0–100 rating that reflects energy, water, waste, sourcing and community practices. Scores of 85 and above are labelled Excellent." },
];

const topics = ["All", "Booking", "Payments", "Account", "Sustainability"];
const contactTopics = ["Booking help", "Payments", "Account", "Feedback", "Something else"];

export default function HelpPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");
  const [open, setOpen] = useState<number | null>(0);

  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [contactTopic, setContactTopic] = useState(contactTopics[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter(
      (f) => (topic === "All" || f.topic === topic) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    );
  }, [query, topic]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = (name ?? user?.name ?? "").trim();
    const em = (email ?? user?.email ?? "").trim().toLowerCase();
    if (!n || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return setError("Please enter your name and a valid email.");
    if (message.trim().length < 10) return setError("Tell us a little more (at least 10 characters).");
    const id = "HS-" + generateId().slice(-6).toUpperCase();
    supportStore.write([
      { id, name: n, email: em, topic: contactTopic, message: message.trim(), createdAt: new Date().toISOString() },
      ...supportStore.read(),
    ]);
    setError("");
    setTicket(id);
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">How can we help?</h1>
        <p className="mt-1 text-slate-500">Search common questions or get in touch with our team.</p>
        <div className="relative mx-auto mt-6 max-w-lg">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <Input value={query} onChange={(e) => { setQuery(e.target.value); setOpen(null); }} placeholder="Search help articles…" aria-label="Search help" className="pl-12" />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap justify-center gap-2">
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => { setTopic(t); setOpen(null); }}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              topic === t ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {results.length === 0 && <p className="py-8 text-center text-slate-500">No articles match your search. Send us a message below.</p>}
        {results.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q} className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium"
              >
                {f.q}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && <p className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300">{f.a}</p>}
            </div>
          );
        })}
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-5">
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Contact support</CardTitle>
            <CardDescription>We usually reply within one business day.</CardDescription>
          </CardHeader>
          <CardContent>
            {ticket ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                <p className="font-medium">Message sent</p>
                <p className="text-sm text-slate-500">Your reference is <span className="font-mono font-semibold">{ticket}</span>.</p>
                <Button variant="outline" size="sm" onClick={() => setTicket("")}>Send another</Button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name" htmlFor="support-name">
                    <Input id="support-name" value={name ?? user?.name ?? ""} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  </Field>
                  <Field label="Email" htmlFor="support-email">
                    <Input id="support-email" type="email" value={email ?? user?.email ?? ""} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </Field>
                </div>
                <Field label="Topic" htmlFor="support-topic">
                  <select id="support-topic" value={contactTopic} onChange={(e) => setContactTopic(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-950">
                    {contactTopics.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Message" htmlFor="support-message" error={error || undefined}>
                  <textarea id="support-message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-950" />
                </Field>
                <Button type="submit"><Send className="h-4 w-4" /> Send message</Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2 h-fit">
          <CardContent className="p-6 space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-950">
              <MessageCircle className="h-6 w-6" />
            </div>
            <p className="font-semibold">Need an answer now?</p>
            <p className="text-sm text-slate-500">Our AI Concierge can help with trips, recommendations and more, any time.</p>
            <Link href="/concierge"><Button className="w-full">Chat with Concierge</Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
