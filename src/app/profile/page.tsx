"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  User,
  Bell,
  Leaf,
  CreditCard,
  Shield,
  Camera,
  Trash2,
  Plus,
  Loader2,
  Download,
  LogOut,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Toast, type ToastState } from "@/components/ui/toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RequireAuth } from "@/components/auth/require-auth";
import { PasswordInput } from "@/components/auth/password-input";
import { useAuth } from "@/hooks/use-auth";
import {
  updateProfile,
  updateSettings,
  changePassword,
  deleteAccount,
  type StoredUser,
  type PaymentMethod,
  type NotificationSettings,
} from "@/lib/auth";
import { bookingsStore, favoritesStore } from "@/lib/user-data";
import { detectBrand, luhn, formatCardNumber, formatExpiryInput, parseExpiry, expiryLabel } from "@/lib/cards";
import { fileToAvatar } from "@/lib/image";
import { getThemeMode, setThemeMode, type ThemeMode } from "@/lib/theme";
import { generateId, getCategoryLabel, cn } from "@/lib/utils";
import type { HotelCategory } from "@/types";

const tabs = [
  { id: "account", label: "Account", icon: User },
  { id: "preferences", label: "Travel preferences", icon: Leaf },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "security", label: "Security", icon: Shield },
] as const;
type TabId = (typeof tabs)[number]["id"];

type Notify = (message: string, tone?: "success" | "error") => void;

const selectCls =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-950";

function SettingRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

/* ------------------------------ Account ------------------------------ */

function AccountTab({ user, notify }: { user: StoredUser; notify: Notify }) {
  const s = user.settings;
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(s.phone);
  const [location, setLocation] = useState(s.location);
  const [bio, setBio] = useState(s.bio);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty =
    name !== user.name || email !== user.email || phone !== s.phone || location !== s.location || bio !== s.bio;

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return notify("Please choose an image file", "error");
    if (file.size > 8 * 1024 * 1024) return notify("Image must be under 8 MB", "error");
    setUploading(true);
    try {
      updateSettings(user.id, { avatar: await fileToAvatar(file) });
      notify("Profile photo updated");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Couldn’t update photo", "error");
    } finally {
      setUploading(false);
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (phone.trim() && !/^\+?[\d\s().-]{7,20}$/.test(phone.trim())) next.phone = "Enter a valid phone number.";
    if (bio.length > 160) next.bio = "Keep your bio under 160 characters.";
    if (Object.keys(next).length) return setErrors(next);
    const res = updateProfile(user.id, { name, email });
    if (!res.ok) next[/email|account/i.test(res.error) ? "email" : "name"] = res.error;
    setErrors(next);
    if (Object.keys(next).length) return;
    updateSettings(user.id, { phone: phone.trim(), location: location.trim(), bio: bio.trim() });
    setName(name.trim());
    setEmail(email.trim().toLowerCase());
    notify("Account details saved");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>Your personal information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          {s.avatar ? (
            <img src={s.avatar} alt="Your profile photo" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-2xl font-semibold text-white">
              {initials || "U"}
            </span>
          )}
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} aria-label="Upload profile photo" />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              {s.avatar ? "Change photo" : "Upload photo"}
            </Button>
            {s.avatar && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  updateSettings(user.id, { avatar: "" });
                  notify("Profile photo removed");
                }}
              >
                Remove
              </Button>
            )}
          </div>
        </div>

        <form onSubmit={save} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="p-name" error={errors.name}>
              <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </Field>
            <Field label="Email" htmlFor="p-email" error={errors.email}>
              <Input id="p-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </Field>
            <Field label="Phone" htmlFor="p-phone" error={errors.phone} hint="Optional">
              <Input id="p-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 415 555 0134" autoComplete="tel" />
            </Field>
            <Field label="Home city" htmlFor="p-loc" hint="Optional">
              <Input id="p-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="San Francisco, USA" />
            </Field>
          </div>
          <Field label="About you" htmlFor="p-bio" error={errors.bio} hint={`${bio.length}/160`}>
            <textarea
              id="p-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us how you like to travel"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-950"
            />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" disabled={!dirty}>Save changes</Button>
            {dirty && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setName(user.name);
                  setEmail(user.email);
                  setPhone(s.phone);
                  setLocation(s.location);
                  setBio(s.bio);
                  setErrors({});
                }}
              >
                Discard
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

/* ---------------------------- Preferences ---------------------------- */

const categoryOptions: HotelCategory[] = ["boutique", "eco", "luxury", "urban", "business", "resort"];
const themeOptions: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

function PreferencesTab({ user, notify }: { user: StoredUser; notify: Notify }) {
  const s = user.settings;
  const [theme, setTheme] = useState<ThemeMode>("system");
  useEffect(() => setTheme(getThemeMode()), []);

  const toggleCategory = (c: HotelCategory) => {
    const has = s.categories.includes(c);
    updateSettings(user.id, { categories: has ? s.categories.filter((x) => x !== c) : [...s.categories, c] });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Travel preferences</CardTitle>
          <CardDescription>These re-order your results on the Hotels page. Changes save automatically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-3">
            <SettingRow
              title="Prioritize high sustainability"
              description="Show eco-forward properties first"
              checked={s.ecoPref}
              onChange={(v) => { updateSettings(user.id, { ecoPref: v }); notify("Preference saved"); }}
            />
            <SettingRow
              title="Remote-work ready"
              description="Prefer strong WiFi and workspace options"
              checked={s.workReady}
              onChange={(v) => { updateSettings(user.id, { workReady: v }); notify("Preference saved"); }}
            />
            <SettingRow
              title="Travelling with a pet"
              description="Prefer pet-friendly hotels"
              checked={s.petFriendly}
              onChange={(v) => { updateSettings(user.id, { petFriendly: v }); notify("Preference saved"); }}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="budget" className="text-sm font-medium">Comfortable budget per night</label>
              <span className="text-sm font-semibold text-teal-600">${s.budgetMax}</span>
            </div>
            <input
              id="budget"
              type="range"
              min={100}
              max={800}
              step={25}
              value={s.budgetMax}
              onChange={(e) => updateSettings(user.id, { budgetMax: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Favourite hotel styles</p>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((c) => {
                const on = s.categories.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleCategory(c)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                      on
                        ? "bg-teal-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    )}
                  >
                    {getCategoryLabel(c)}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how Lumina Stay looks on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
            {themeOptions.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="radio"
                aria-checked={theme === id}
                onClick={() => { setThemeMode(id); setTheme(id); notify(`Theme: ${label}`); }}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors",
                  theme === id
                    ? "border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                    : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* --------------------------- Notifications --------------------------- */

const notificationRows: { key: keyof NotificationSettings; title: string; description: string }[] = [
  { key: "email", title: "Email updates", description: "Booking confirmations and receipts" },
  { key: "reminders", title: "Trip reminders", description: "A nudge before check-in" },
  { key: "deals", title: "Offers and deals", description: "Promo codes and seasonal discounts" },
  { key: "newsletter", title: "Monthly newsletter", description: "Destination ideas and travel stories" },
  { key: "push", title: "Push notifications", description: "Real-time alerts on your device" },
  { key: "sms", title: "SMS alerts", description: "Text messages for urgent changes" },
];

function NotificationsTab({ user, notify }: { user: StoredUser; notify: Notify }) {
  const n = user.settings.notifications;
  const allOn = notificationRows.every((r) => n[r.key]);

  const set = (patch: Partial<NotificationSettings>, msg = "Notification settings saved") => {
    updateSettings(user.id, { notifications: { ...n, ...patch } });
    notify(msg);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what you hear about. Changes save automatically.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {notificationRows.map((r) => (
          <SettingRow
            key={r.key}
            title={r.title}
            description={r.description}
            checked={n[r.key]}
            onChange={(v) => set({ [r.key]: v } as Partial<NotificationSettings>)}
          />
        ))}
        <div className="pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              set(
                Object.fromEntries(notificationRows.map((r) => [r.key, !allOn])) as Partial<NotificationSettings>,
                allOn ? "All notifications off" : "All notifications on"
              )
            }
          >
            {allOn ? "Turn all off" : "Turn all on"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------ Payments ------------------------------ */

function CardForm({
  initial,
  onSave,
  onCancel,
  isFirst,
}: {
  initial?: PaymentMethod;
  onSave: (p: Omit<PaymentMethod, "id" | "isDefault"> & { makeDefault: boolean }) => void;
  onCancel: () => void;
  isFirst: boolean;
}) {
  const editing = !!initial;
  const [holder, setHolder] = useState(initial?.holder ?? "");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState(initial ? expiryLabel(initial) : "");
  const [cvc, setCvc] = useState("");
  const [makeDefault, setMakeDefault] = useState(isFirst);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const digits = number.replace(/\D/g, "");
    if (holder.trim().length < 2) next.holder = "Enter the name on the card.";
    if (!editing && (digits.length < 13 || !luhn(digits))) next.number = "Enter a valid card number.";
    const exp = parseExpiry(expiry);
    if (!exp) next.expiry = "Use a future date as MM/YY.";
    if (!editing && !/^\d{3,4}$/.test(cvc)) next.cvc = "3 or 4 digits.";
    setErrors(next);
    if (Object.keys(next).length || !exp) return;
    onSave({
      brand: editing ? initial!.brand : detectBrand(digits),
      last4: editing ? initial!.last4 : digits.slice(-4),
      holder: holder.trim(),
      expMonth: exp.month,
      expYear: exp.year,
      makeDefault,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4 dark:border-teal-900 dark:bg-teal-950/20" noValidate>
      <p className="text-sm font-semibold">{editing ? `Edit ${initial!.brand} •••• ${initial!.last4}` : "Add a card"}</p>
      <Field label="Name on card" htmlFor="c-holder" error={errors.holder}>
        <Input id="c-holder" value={holder} onChange={(e) => setHolder(e.target.value)} autoComplete="cc-name" />
      </Field>
      {!editing && (
        <Field label="Card number" htmlFor="c-number" error={errors.number} hint={number ? detectBrand(number.replace(/\D/g, "")) : undefined}>
          <Input id="c-number" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={number} onChange={(e) => setNumber(formatCardNumber(e.target.value))} />
        </Field>
      )}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Expiry" htmlFor="c-exp" error={errors.expiry}>
          <Input id="c-exp" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(formatExpiryInput(e.target.value))} />
        </Field>
        {!editing && (
          <Field label="CVC" htmlFor="c-cvc" error={errors.cvc} hint="Never stored">
            <Input id="c-cvc" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, ""))} />
          </Field>
        )}
      </div>
      {!isFirst && !(editing && initial!.isDefault) && (
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} className="h-4 w-4 rounded accent-teal-600" />
          Make this my default card
        </label>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm">{editing ? "Save card" : "Add card"}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

function PaymentsTab({ user, notify }: { user: StoredUser; notify: Notify }) {
  const cards = user.settings.payments;
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const setCards = (next: PaymentMethod[]) => updateSettings(user.id, { payments: next });

  const withDefault = (list: PaymentMethod[], id: string | null) =>
    list.map((c, i) => ({ ...c, isDefault: id ? c.id === id : i === 0 }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payments</CardTitle>
        <CardDescription>Manage payment methods. Only the last four digits are stored in this demo.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {cards.length === 0 && !adding && (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
            No payment methods yet.
          </p>
        )}

        {cards.map((c) =>
          editingId === c.id ? (
            <CardForm
              key={c.id}
              initial={c}
              isFirst={cards.length === 1}
              onCancel={() => setEditingId(null)}
              onSave={(p) => {
                const updated = cards.map((x) => (x.id === c.id ? { ...x, holder: p.holder, expMonth: p.expMonth, expYear: p.expYear } : x));
                setCards(p.makeDefault ? withDefault(updated, c.id) : updated);
                setEditingId(null);
                notify("Card updated");
              }}
            />
          ) : (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-14 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {c.brand}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    •••• {c.last4}
                    {c.isDefault && (
                      <span className="ml-2 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {c.holder} · Expires {expiryLabel(c)}
                  </p>
                </div>
              </div>
              {removingId === c.id ? (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-500">Remove this card?</span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      const rest = cards.filter((x) => x.id !== c.id);
                      setCards(c.isDefault ? withDefault(rest, null) : rest);
                      setRemovingId(null);
                      notify("Card removed");
                    }}
                  >
                    Remove
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setRemovingId(null)}>Keep</Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  {!c.isDefault && (
                    <Button size="sm" variant="ghost" onClick={() => { setCards(withDefault(cards, c.id)); notify("Default card updated"); }}>
                      Make default
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => { setEditingId(c.id); setAdding(false); }}>Edit</Button>
                  <Button size="sm" variant="ghost" aria-label={`Remove card ending ${c.last4}`} onClick={() => setRemovingId(c.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              )}
            </div>
          )
        )}

        {adding ? (
          <CardForm
            isFirst={cards.length === 0}
            onCancel={() => setAdding(false)}
            onSave={(p) => {
              const card: PaymentMethod = {
                id: generateId(),
                brand: p.brand,
                last4: p.last4,
                holder: p.holder,
                expMonth: p.expMonth,
                expYear: p.expYear,
                isDefault: false,
              };
              const list = [...cards, card];
              setCards(withDefault(list, p.makeDefault || cards.length === 0 ? card.id : cards.find((x) => x.isDefault)?.id ?? card.id));
              setAdding(false);
              notify("Card added");
            }}
          />
        ) : (
          <Button variant="outline" size="sm" onClick={() => { setAdding(true); setEditingId(null); }}>
            <Plus className="h-4 w-4" /> Add payment method
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/* ------------------------------ Security ------------------------------ */

function SecurityTab({ user, notify }: { user: StoredUser; notify: Notify }) {
  const s = user.settings;
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteText, setDeleteText] = useState("");

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!current || !next) return setError("Fill in all password fields.");
    if (next !== confirm) return setError("New passwords don’t match.");
    setBusy(true);
    const res = await changePassword(user.id, current, next);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setCurrent("");
    setNext("");
    setConfirm("");
    notify("Password updated");
  };

  const downloadData = () => {
    const data = {
      account: { name: user.name, email: user.email, createdAt: user.createdAt, settings: { ...s, avatar: s.avatar ? "(image omitted)" : "" } },
      bookings: bookingsStore.read()[user.id] ?? [],
      savedStays: favoritesStore.read()[user.id] ?? [],
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lumina-stay-data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify("Your data was downloaded");
  };

  const onDelete = () => {
    deleteAccount(user.id);
    // Full navigation avoids racing the route guard that reacts to the ended session
    window.location.assign("/signout?deleted=1");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>Use at least 8 characters with a letter and a number.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onChangePassword} className="max-w-sm space-y-4" noValidate>
            <Field label="Current password" htmlFor="sec-current">
              <PasswordInput id="sec-current" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
            </Field>
            <Field label="New password" htmlFor="sec-new">
              <PasswordInput id="sec-new" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            </Field>
            <Field label="Confirm new password" htmlFor="sec-confirm" error={error || undefined}>
              <PasswordInput id="sec-confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </Field>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account protection</CardTitle>
          <CardDescription>Extra safeguards for your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <SettingRow
            title="Two-factor authentication"
            description="Demo setting: your choice is saved, but no codes are sent without a real backend"
            checked={s.twoFactor}
            onChange={(v) => { updateSettings(user.id, { twoFactor: v }); notify(v ? "Two-factor enabled" : "Two-factor disabled"); }}
          />
          <SettingRow
            title="Sign-in alerts"
            description="Email me when a new device signs in"
            checked={s.loginAlerts}
            onChange={(v) => { updateSettings(user.id, { loginAlerts: v }); notify("Security setting saved"); }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>Download a copy of your account, trips and saved stays.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={downloadData}>
            <Download className="h-4 w-4" /> Download my data
          </Button>
          <Link href="/signout">
            <Button variant="outline">
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="border-red-200 dark:border-red-900/60">
        <CardHeader>
          <CardTitle className="text-red-600 dark:text-red-400">Delete account</CardTitle>
          <CardDescription>Permanently removes your account, trips, saved stays and settings from this browser.</CardDescription>
        </CardHeader>
        <CardContent>
          {!deleting ? (
            <Button variant="outline" className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40" onClick={() => setDeleting(true)}>
              <Trash2 className="h-4 w-4" /> Delete my account
            </Button>
          ) : (
            <div className="max-w-sm space-y-3">
              <Field label={`Type ${user.email} to confirm`} htmlFor="del-confirm">
                <Input id="del-confirm" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} autoComplete="off" />
              </Field>
              <div className="flex gap-2">
                <Button variant="destructive" disabled={deleteText.trim().toLowerCase() !== user.email} onClick={onDelete}>
                  Permanently delete
                </Button>
                <Button variant="ghost" onClick={() => { setDeleting(false); setDeleteText(""); }}>Cancel</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* -------------------------------- Page -------------------------------- */

function ProfileContent({ user }: { user: StoredUser }) {
  const [active, setActive] = useState<TabId>("account");
  const [toast, setToast] = useState<ToastState | null>(null);
  const notify = useCallback<Notify>((message, tone = "success") => setToast({ message, tone }), []);
  const clearToast = useCallback(() => setToast(null), []);

  // Allow deep links such as /profile#payments
  useEffect(() => {
    const hash = window.location.hash.replace("#", "") as TabId;
    if (tabs.some((t) => t.id === hash)) setActive(hash);
  }, []);

  const select = (id: TabId) => {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold tracking-tight mb-1">Profile &amp; Settings</h1>
      <p className="text-slate-500 mb-8">Signed in as {user.email}</p>

      <Toast toast={toast} onDone={clearToast} />

      <div className="flex flex-col md:flex-row gap-8">
        <nav className="md:w-52 shrink-0 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0" aria-label="Settings sections">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => select(t.id)}
                aria-current={active === t.id ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-colors whitespace-nowrap md:w-full",
                  active === t.id
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 min-w-0">
          {active === "account" && <AccountTab user={user} notify={notify} />}
          {active === "preferences" && <PreferencesTab user={user} notify={notify} />}
          {active === "notifications" && <NotificationsTab user={user} notify={notify} />}
          {active === "payments" && <PaymentsTab user={user} notify={notify} />}
          {active === "security" && <SecurityTab user={user} notify={notify} />}
        </div>
      </div>
    </div>
  );
}

function ProfileGate() {
  const { user } = useAuth();
  if (!user) return null;
  return <ProfileContent key={user.id} user={user} />;
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileGate />
    </RequireAuth>
  );
}
