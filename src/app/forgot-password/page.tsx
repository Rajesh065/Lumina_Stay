"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { AuthShell } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { accountExists, resetPassword, validatePassword } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Enter your email address.");
    if (!accountExists(email)) return setError("We couldn’t find an account with that email.");
    setStep("reset");
  };

  const onReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const pwError = validatePassword(password);
    if (pwError) return setError(pwError);
    if (password !== confirm) return setError("Passwords don’t match.");
    setBusy(true);
    const res = await resetPassword(email, password);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setStep("done");
  };

  const errorBox = error && (
    <div role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
      {error}
    </div>
  );

  return (
    <AuthShell
      title={step === "done" ? "Password updated" : "Reset your password"}
      subtitle={
        step === "email"
          ? "Enter the email you signed up with."
          : step === "reset"
          ? `Choose a new password for ${email.trim().toLowerCase()}.`
          : "You can now sign in with your new password."
      }
      footer={
        <Link href="/signin" className="font-medium text-teal-600 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {step === "email" && (
        <form onSubmit={onEmail} className="space-y-4" noValidate>
          {errorBox}
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          </Field>
          <Button type="submit" className="w-full">Continue</Button>
          <p className="text-xs text-slate-400">
            Demo note: accounts are stored in this browser, so there is no email to send. With a real backend this
            step would email you a secure reset link.
          </p>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={onReset} className="space-y-4" noValidate>
          {errorBox}
          <Field label="New password" htmlFor="password" hint="At least 8 characters with a letter and a number.">
            <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm">
            <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Update password
          </Button>
        </form>
      )}

      {step === "done" && (
        <div className="text-center space-y-5">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <Link href="/signin">
            <Button className="w-full">Sign in</Button>
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
