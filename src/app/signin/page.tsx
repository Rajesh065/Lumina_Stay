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
import { signIn, signInDemo, currentNext, DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/auth";

export default function SignInPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Already signed in (or just signed in): go where the visitor was headed
  useEffect(() => {
    if (ready && user) router.replace(currentNext());
  }, [ready, user, router]);

  const [nextParam, setNextParam] = useState<string | null>(null);
  useEffect(() => {
    setNextParam(new URLSearchParams(window.location.search).get("next"));
  }, []);
  const signupHref = nextParam ? `/signup?next=${encodeURIComponent(nextParam)}` : "/signup";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await signIn(email, password);
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
    }
    // on success the effect above redirects
  };

  const onDemo = async () => {
    setBusy(true);
    setError("");
    await signInDemo();
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your trips, saved stays and preferences."
      footer={
        <>
          New to Lumina Stay?{" "}
          <Link href={signupHref} className="font-medium text-teal-600 hover:underline">
            Create an account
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
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <div className="flex justify-end -mt-1">
          <Link href="/forgot-password" className="text-xs font-medium text-teal-600 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        or
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <Button type="button" variant="outline" className="w-full" onClick={onDemo} disabled={busy}>
        Continue with demo account
      </Button>
      <p className="mt-2 text-center text-xs text-slate-400">
        {DEMO_EMAIL} · {DEMO_PASSWORD}
      </p>
    </AuthShell>
  );
}
