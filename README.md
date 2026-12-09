# Lumina Stay — Smart Hospitality Platform

A modern, fully interactive hotel discovery & booking experience built for the present generation of travelers.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Lucide React

## Why this domain?

Travelers today care about:
- Design & atmosphere (not just star ratings)
- Real sustainability (not greenwashing)
- Seamless digital experiences (contactless, app-first)
- Ability to work remotely while traveling
- Personalized help without phone queues

Lumina Stay addresses exactly that.

## Features

| Page | What works |
|------|------------|
| **Discover** | Hero search, featured hotels, value props, destination chips |
| **Hotels** | Live search, category / rating / eco filters, result cards |
| **Hotel detail** | Image gallery, amenities, room selection, reviews, sticky booking card |
| **Booking** | Date & guest selection, price calculation, confirmation flow |
| **My Trips** | Upcoming & past bookings with status |
| **AI Concierge** | Chat interface with suggestions & simulated intelligent replies |
| **Sign in / Sign up / Sign out** | Account creation, login with validation, password reset, demo account, return-to-page redirect |
| **Destinations** | Browse cities (search + sort) that link into filtered hotel results |
| **Offers** | Promo codes with copy button; codes are validated and applied on the booking page |
| **Saved stays** | Heart any hotel (list + detail pages) and manage your wishlist |
| **Help** | Searchable FAQ and a contact form |
| **Profile & Settings** | Editable account (photo upload, phone, bio), travel preferences (re-rank Hotels), theme, notifications, saved cards (add / edit / default / remove), password change, data export, account deletion |

All navigation, buttons, filters, forms, and interactions work client-side without errors.
**My Trips**, **Saved stays**, **Profile** and **Booking** require an account. Bookings and favourites are stored per user in your browser (localStorage).

**Quick start:** open `/signin` and press *Continue with demo account* (`alex@email.com` / `demo1234`, comes with sample trips), or create your own account at `/signup`.
Light / dark theme toggle in the navbar (follows your OS by default).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Styling setup (Tailwind CSS 4)

Tailwind 4 runs through PostCSS, so the project needs `postcss.config.mjs` (using `@tailwindcss/postcss`).
Without it, `globals.css` is never processed and the site renders completely unstyled.

## Project structure

```
src/
├── app/
│   ├── page.tsx              # Discover (home)
│   ├── hotels/               # Listing + filters
│   ├── hotel/[slug]/         # Hotel detail
│   ├── booking/              # Reservation flow
│   ├── trips/                # My bookings (auth required)
│   ├── concierge/            # AI chat
│   ├── profile/              # Settings (auth required)
│   ├── signin/ signup/ signout/ forgot-password/
│   ├── destinations/ offers/ saved/ help/
├── components/
│   ├── ui/                   # Button, Card, Input, Switch, Field, Toast
│   ├── auth/                 # AuthShell, PasswordInput, RequireAuth
│   ├── hotels/               # HeartButton
│   └── layout/               # Navbar (tabs, saved badge, account menu)
├── data/mock.ts              # Hotels, rooms, reviews, bookings
├── data/offers.ts            # Promo codes + validation
├── hooks/                    # use-auth, use-bookings, use-favorites
├── lib/auth.ts               # Client-side demo auth (localStorage)
├── lib/utils.ts              # Formatters & helpers
└── types/                    # TypeScript interfaces
```

## Notes

This is a frontend demonstration with rich mock data. In production you would connect:
- A real booking / availability API
- Payment provider (Stripe, etc.)
- An LLM for the concierge
- Real authentication: `src/lib/auth.ts` is a browser-only demo (salted SHA-256 hashes in localStorage). Replace it with NextAuth / Clerk / Supabase etc. before going live

MIT License
