"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { AuthShell } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { useAuth } from "@/hooks/use-auth";
import { signUp, currentNext, passwordStrength, validatePassword } from "@/lib/auth";
import { cn } from "@/lib/utils";

const barColors = ["bg-slate-200", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"];

export default function SignUpPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(currentNext());
  }, [ready, user, router]);

  const strength = passwordStrength(password);
  const mismatch = confirm.length > 0 && confirm !== password;

  const [nextParam, setNextParam] = useState<string | null>(null);
  useEffect(() => {
    setNextParam(new URLSearchParams(window.location.search).get("next"));
  }, []);
  const signinHref = nextParam ? `/signin?next=${encodeURIComponent(nextParam)}` : "/signin";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const pwError = validatePassword(password);
    if (pwError) return setError(pwError);
    if (password !== confirm) return setError("Passwords don’t match.");
    if (!agree) return setError("Please accept the terms to continue.");
    setBusy(true);
    const res = await signUp({ name, email, password });
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save stays, track trips and get recommendations made for you."
      footer={
        <>
          Already have an account?{" "}
          <Link href={signinHref} className="font-medium text-teal-600 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            {error}
          </div>
        )}
        <Field label="Full name" htmlFor="name">
          <Input id="name" autoComplete="name" placeholder="Alex Rivera" value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters with a letter and a number.">
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {password && (
            <div className="pt-1.5" aria-live="polite">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={cn("h-1 flex-1 rounded-full", i <= strength.score ? barColors[strength.score] : "bg-slate-200 dark:bg-slate-800")} />
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">Strength: {strength.label}</p>
            </div>
          )}
        </Field>
        <Field label="Confirm password" htmlFor="confirm" error={mismatch ? "Passwords don’t match." : undefined}>
          <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </Field>
        <label className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 rounded accent-teal-600" />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
