"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFavorites } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";

interface HeartButtonProps {
  slug: string;
  /** "overlay" = round icon over an image, "pill" = labelled button */
  variant?: "overlay" | "pill";
  className?: string;
}

export function HeartButton({ slug, variant = "overlay", className }: HeartButtonProps) {
  const { isFavorite, toggle } = useFavorites();
  const router = useRouter();
  const saved = isFavorite(slug);

  const onClick = (e: React.MouseEvent) => {
    // Cards are wrapped in <Link>; don't navigate when saving
    e.preventDefault();
    e.stopPropagation();
    if (!toggle(slug)) {
      const next = window.location.pathname + window.location.search;
      router.push(`/signin?next=${encodeURIComponent(next)}`);
    }
  };

  const label = saved ? "Remove from saved stays" : "Save this stay";

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
          saved
            ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800",
          className
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow backdrop-blur transition-transform hover:scale-110 dark:bg-slate-900/90",
        saved ? "text-rose-500" : "text-slate-600 dark:text-slate-300",
        className
      )}
    >
      <Heart className={cn("h-[18px] w-[18px]", saved && "fill-current")} />
    </button>
  );
}
