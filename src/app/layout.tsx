import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: "Lumina Stay — Smart Hospitality for Modern Travelers",
  description:
    "Discover and book thoughtfully designed hotels with AI-powered recommendations, sustainability scores, contactless experiences, and a personal digital concierge. Built for the present generation of travelers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('lumina-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 text-white font-bold text-xs">
                    L
                  </div>
                  <span className="font-semibold">Lumina Stay</span>
                </div>
                <p className="text-sm text-slate-500 max-w-xs">
                  Modern hospitality for travelers who care about design, sustainability, and seamless experiences.
                </p>
              </div>
              <div className="flex gap-12 text-sm">
                <div>
                  <p className="font-medium mb-2">Explore</p>
                  <ul className="space-y-1 text-slate-500">
                    <li><Link href="/hotels" className="hover:text-teal-600">Hotels</Link></li>
                    <li><Link href="/destinations" className="hover:text-teal-600">Destinations</Link></li>
                    <li><Link href="/offers" className="hover:text-teal-600">Offers</Link></li>
                    <li><Link href="/concierge" className="hover:text-teal-600">AI Concierge</Link></li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium mb-2">Company</p>
                  <ul className="space-y-1 text-slate-500">
                    <li><Link href="/hotels?eco=1" className="hover:text-teal-600">Sustainability</Link></li>
                    <li><Link href="/help" className="hover:text-teal-600">Help center</Link></li>
                    <li><Link href="/trips" className="hover:text-teal-600">My Trips</Link></li>
                    <li><Link href="/saved" className="hover:text-teal-600">Saved stays</Link></li>
                    <li><Link href="/profile" className="hover:text-teal-600">Account</Link></li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">
              © 2026 Lumina Stay. Built with Next.js 16 · React 19 · Tailwind CSS 4.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
