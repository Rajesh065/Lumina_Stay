/**
 * Tiny localStorage-backed external store, designed for useSyncExternalStore.
 * - read() returns a referentially stable value until the stored string changes
 * - write() persists and notifies every subscriber (same tab + other tabs)
 */
export function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined = undefined;
  let cache: T = fallback;

  function read(): T {
    if (typeof window === "undefined") return fallback;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cache;
    }
    if (raw === cachedRaw) return cache;
    cachedRaw = raw;
    try {
      cache = raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      cache = fallback;
    }
    return cache;
  }

  function write(next: T) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // storage unavailable: keep the value in memory for this session
      cache = next;
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  const server = () => fallback;

  return { read, write, subscribe, server };
}
