import { createStore } from "@/lib/local-store";
import { bookingsStore, favoritesStore } from "@/lib/user-data";
import { generateId } from "@/lib/utils";
import type { HotelCategory } from "@/types";

/**
 * Client-side demo authentication.
 * Accounts live in this browser's localStorage and passwords are salted + hashed,
 * but this is NOT a substitute for a real backend. Swap these functions for
 * calls to your auth provider (NextAuth, Clerk, Supabase, …) in production.
 */

export interface PaymentMethod {
  id: string;
  brand: "Visa" | "Mastercard" | "Amex" | "Discover" | "Card";
  last4: string;
  holder: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  deals: boolean;
  reminders: boolean;
  newsletter: boolean;
}

export interface UserSettings {
  phone: string;
  location: string;
  bio: string;
  avatar: string; // data URL or ""
  ecoPref: boolean;
  workReady: boolean;
  petFriendly: boolean;
  budgetMax: number;
  categories: HotelCategory[];
  notifications: NotificationSettings;
  twoFactor: boolean;
  loginAlerts: boolean;
  payments: PaymentMethod[];
}

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  settings: UserSettings;
}

export type Result = { ok: true } | { ok: false; error: string };
const ok = (): Result => ({ ok: true });
const fail = (error: string): Result => ({ ok: false, error });

export const defaultSettings: UserSettings = {
  phone: "",
  location: "",
  bio: "",
  avatar: "",
  ecoPref: true,
  workReady: false,
  petFriendly: false,
  budgetMax: 400,
  categories: [],
  notifications: { email: true, sms: false, push: true, deals: true, reminders: true, newsletter: false },
  twoFactor: false,
  loginAlerts: true,
  payments: [],
};

export const DEMO_ID = "demo-alex";
export const DEMO_EMAIL = "alex@email.com";
export const DEMO_PASSWORD = "demo1234";

export const usersStore = createStore<StoredUser[]>("lumina-users-v1", []);
export const sessionStore = createStore<string | null>("lumina-session-v1", null);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const normEmail = (e: string) => e.trim().toLowerCase();

export function validatePassword(pw: string): string | null {
  if (pw.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Use at least one letter and one number.";
  return null;
}

export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  const score = Math.min(4, s) as 0 | 1 | 2 | 3 | 4;
  return { score, label: ["Too short", "Weak", "Fair", "Good", "Strong"][pw ? score : 0] };
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback for non-secure contexts (plain http on a LAN address)
  let h = 5381;
  for (const b of data) h = ((h << 5) + h + b) >>> 0;
  return "x" + h.toString(16);
}

function patchUser(id: string, fn: (u: StoredUser) => StoredUser) {
  usersStore.write(usersStore.read().map((u) => (u.id === id ? fn(u) : u)));
}

/* ---------- account lifecycle ---------- */

export async function signUp(input: { name: string; email: string; password: string }): Promise<Result> {
  const name = input.name.trim();
  const email = normEmail(input.email);
  if (name.length < 2) return fail("Please enter your full name.");
  if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
  const pwError = validatePassword(input.password);
  if (pwError) return fail(pwError);
  if (usersStore.read().some((u) => u.email === email)) {
    return fail("An account with this email already exists. Try signing in instead.");
  }
  const id = generateId();
  const passwordHash = await hashPassword(input.password, id);
  const user: StoredUser = {
    id,
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
    settings: { ...defaultSettings },
  };
  usersStore.write([...usersStore.read(), user]);
  sessionStore.write(id);
  return ok();
}

export async function signIn(emailInput: string, password: string): Promise<Result> {
  const email = normEmail(emailInput);
  if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
  if (!password) return fail("Enter your password.");
  const user = usersStore.read().find((u) => u.email === email);
  const bad = fail("Incorrect email or password.");
  if (!user) return bad;
  const hash = await hashPassword(password, user.id);
  if (hash !== user.passwordHash) return bad;
  sessionStore.write(user.id);
  return ok();
}

/** Creates the demo account on first use, then signs in. */
export async function signInDemo(): Promise<Result> {
  if (!usersStore.read().some((u) => u.id === DEMO_ID)) {
    const demo: StoredUser = {
      id: DEMO_ID,
      name: "Alex Rivera",
      email: DEMO_EMAIL,
      passwordHash: await hashPassword(DEMO_PASSWORD, DEMO_ID),
      createdAt: new Date().toISOString(),
      settings: {
        ...defaultSettings,
        phone: "+1 415 555 0134",
        location: "San Francisco, USA",
        bio: "Remote designer who loves slow mornings and sustainable stays.",
        workReady: true,
        payments: [
          { id: "pm-demo", brand: "Visa", last4: "4242", holder: "Alex Rivera", expMonth: 12, expYear: 2027, isDefault: true },
        ],
      },
    };
    usersStore.write([...usersStore.read(), demo]);
  }
  sessionStore.write(DEMO_ID);
  return ok();
}

export function signOut() {
  sessionStore.write(null);
}

export function updateProfile(id: string, input: { name: string; email: string }): Result {
  const name = input.name.trim();
  const email = normEmail(input.email);
  if (name.length < 2) return fail("Please enter your full name.");
  if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
  if (usersStore.read().some((u) => u.id !== id && u.email === email)) {
    return fail("Another account already uses this email.");
  }
  patchUser(id, (u) => ({ ...u, name, email }));
  return ok();
}

export function updateSettings(id: string, patch: Partial<UserSettings>) {
  patchUser(id, (u) => ({ ...u, settings: { ...u.settings, ...patch } }));
}

export async function changePassword(id: string, current: string, next: string): Promise<Result> {
  const user = usersStore.read().find((u) => u.id === id);
  if (!user) return fail("You need to be signed in.");
  if ((await hashPassword(current, id)) !== user.passwordHash) return fail("Current password is incorrect.");
  const pwError = validatePassword(next);
  if (pwError) return fail(pwError);
  if (current === next) return fail("New password must be different from the current one.");
  const passwordHash = await hashPassword(next, id);
  patchUser(id, (u) => ({ ...u, passwordHash }));
  return ok();
}

/** Demo password reset: in production this would be an emailed, expiring link. */
export function accountExists(emailInput: string): boolean {
  const email = normEmail(emailInput);
  return usersStore.read().some((u) => u.email === email);
}

export async function resetPassword(emailInput: string, next: string): Promise<Result> {
  const email = normEmail(emailInput);
  const user = usersStore.read().find((u) => u.email === email);
  if (!user) return fail("We couldn’t find an account with that email.");
  const pwError = validatePassword(next);
  if (pwError) return fail(pwError);
  const passwordHash = await hashPassword(next, user.id);
  patchUser(user.id, (u) => ({ ...u, passwordHash }));
  return ok();
}

export function deleteAccount(id: string) {
  usersStore.write(usersStore.read().filter((u) => u.id !== id));
  const { [id]: _b, ...bookings } = bookingsStore.read();
  const { [id]: _f, ...favorites } = favoritesStore.read();
  void _b;
  void _f;
  bookingsStore.write(bookings);
  favoritesStore.write(favorites);
  sessionStore.write(null);
}

/** Only allow same-site relative redirects. */
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (value.startsWith("/signin") || value.startsWith("/signup") || value.startsWith("/signout")) return "/";
  return value;
}

export function currentNext(): string {
  if (typeof window === "undefined") return "/";
  return safeNext(new URLSearchParams(window.location.search).get("next"));
}
