"use client";

import { useEffect } from "react";
import { Check, AlertCircle } from "lucide-react";

export interface ToastState {
  message: string;
  tone?: "success" | "error";
}

export function Toast({ toast, onDone }: { toast: ToastState | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [toast, onDone]);

  if (!toast) return null;
  const isError = toast.tone === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full bg-slate-900 text-white px-4 py-2.5 text-sm shadow-xl dark:bg-white dark:text-slate-900"
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 text-red-400" />
      ) : (
        <Check className="h-4 w-4 text-emerald-400" />
      )}
      {toast.message}
    </div>
  );
}
