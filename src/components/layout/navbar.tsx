"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Search,
  Menu,
  X,
  User,
  CalendarDays,
  MessageCircle,
  Home,
  Building2,
  Compass,
  BadgePercent,
  Heart,
  HelpCircle,
  LogOut,
  LogIn,
  Settings,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { useFavorites } from "@/hooks/use-favorites";

const navLinks = [
  { href: "/", label: "Discover", icon: Home },
  { href: "/hotels", label: "Hotels", icon: Building2 },
  { href: "/destinations", label: "Destinations", icon: Compass },
  { href: "/offers", label: "Offers", icon: BadgePercent },
  { href: "/trips", label: "My Trips", icon: CalendarDays },
  { href: "/concierge", label: "AI Concierge", icon: MessageCircle },
  { href: "/help", label: "Help", icon: HelpCircle, desktopXlOnly: true },
];

function isActivePath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(href));
}

function Avatar({ name, src, className }: { name: string; src: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={cn("rounded-full object-cover", className)} />
  ) : (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 font-semibold text-white",
        className
      )}
    >
      {initials || "U"}
    </span>
  );
}

function UserMenu() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close the menu after navigating
  useEffect(() => setOpen(false), [pathname]);

  if (!user) return null;
  const items = [
    { href: "/profile", label: "Profile & settings", icon: Settings },
    { href: "/trips", label: "My trips", icon: CalendarDays },
    { href: "/saved", label: "Saved stays", icon: Heart },
    { href: "/help", label: "Help center", icon: HelpCircle },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <Avatar name={user.name} src={user.settings.avatar} className="h-8 w-8 text-xs" />
        <ChevronDown className={cn("h-4 w-4 text-slate-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Avatar name={user.name} src={user.settings.avatar} className="h-10 w-10 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              role="menuitem"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
          <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
          <Link
            href="/signout"
            role="menuitem"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Link>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, ready } = useAuth();
  const { favorites } = useFavorites();

  // Close the mobile menu whenever the route changes
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white font-bold text-sm shadow-sm">
            L
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Lumina<span className="text-teal-600">Stay</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                link.desktopXlOnly && "hidden xl:block",
                isActivePath(pathname, link.href)
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <Link href="/hotels" className="hidden xl:block" aria-label="Search hotels">
            <Button variant="ghost" size="icon" aria-label="Search" tabIndex={-1}>
              <Search className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/saved" aria-label={`Saved stays${favorites.length ? ` (${favorites.length})` : ""}`} className="relative">
            <Button variant="ghost" size="icon" tabIndex={-1} aria-hidden>
              <Heart className="h-5 w-5" />
            </Button>
            {favorites.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
                {favorites.length}
              </span>
            )}
          </Link>
          <ThemeToggle />

          {ready && user && <UserMenu />}
          {ready && !user && (
            <div className="hidden sm:flex items-center gap-1.5 ml-1">
              <Link href="/signin">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <nav className="flex flex-col p-3 gap-1" aria-label="Mobile">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium",
                    isActivePath(pathname, link.href)
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/saved"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium",
                isActivePath(pathname, "/saved")
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              )}
            >
              <Heart className="h-4 w-4" />
              Saved stays{favorites.length ? ` (${favorites.length})` : ""}
            </Link>

            <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />

            {user ? (
              <>
                <Link
                  href="/profile"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <User className="h-4 w-4" />
                  Profile &amp; settings
                </Link>
                <Link
                  href="/signout"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Link>
              </>
            ) : (
              <div className="flex gap-2 p-1">
                <Link href="/signin" className="flex-1">
                  <Button variant="outline" className="w-full">
                    <LogIn className="h-4 w-4" /> Sign in
                  </Button>
                </Link>
                <Link href="/signup" className="flex-1">
                  <Button className="w-full">Sign up</Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
