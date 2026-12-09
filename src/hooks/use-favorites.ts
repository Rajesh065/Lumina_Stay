"use client";

import { useCallback, useSyncExternalStore } from "react";
import { favoritesStore } from "@/lib/user-data";
import { useAuth } from "@/hooks/use-auth";

const EMPTY: string[] = [];

export function useFavorites() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const all = useSyncExternalStore(favoritesStore.subscribe, favoritesStore.read, favoritesStore.server);
  const favorites = (userId && all[userId]) || EMPTY;

  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites]);

  /** Returns false when signed out so the caller can send the guest to sign in. */
  const toggle = useCallback(
    (slug: string): boolean => {
      if (!userId) return false;
      const cur = favoritesStore.read();
      const list = cur[userId] ?? [];
      favoritesStore.write({
        ...cur,
        [userId]: list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list],
      });
      return true;
    },
    [userId]
  );

  return { favorites, isFavorite, toggle, signedIn: !!userId };
}
