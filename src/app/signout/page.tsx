"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth";

/** Visiting this page ends the session. The navbar's "Sign out" links here. */
export default function SignOutPage() {
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    signOut();
    setDeleted(new URLSearchParams(window.location.search).get("deleted") === "1");
  }, []);

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-950">
        <LogOut className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{deleted ? "Your account was deleted" : "You’ve been signed out"}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {deleted
          ? "Your data has been removed from this browser. You’re always welcome to create a new account."
          : "Thanks for visiting Lumina Stay. Your saved stays and trips will be here when you come back."}
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Link href={deleted ? "/signup" : "/signin"}>
          <Button className="w-full sm:w-auto">{deleted ? "Create new account" : "Sign in again"}</Button>
        </Link>
        <Link href="/">
          <Button variant="outline" className="w-full sm:w-auto">Back to home</Button>
        </Link>
      </div>
    </div>
  );
}
