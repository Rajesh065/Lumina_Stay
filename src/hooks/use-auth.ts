"use client";

import { useMemo, useSyncExternalStore } from "react";
import { sessionStore, usersStore } from "@/lib/auth";

const noopSubscribe = () => () => {};

/** false during SSR / first paint, true once running in the browser. */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function useAuth() {
  const users = useSyncExternalStore(usersStore.subscribe, usersStore.read, usersStore.server);
  const sessionId = useSyncExternalStore(sessionStore.subscribe, sessionStore.read, sessionStore.server);
  const ready = useHydrated();
  const user = useMemo(() => users.find((u) => u.id === sessionId) ?? null, [users, sessionId]);
  return { user, ready, isSignedIn: !!user };
}
