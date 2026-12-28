"use client";

/**
 * The laptops a visitor saved. They live in this browser's localStorage, so nobody has to log in and nothing about the
 * visitor is sent to us. Only the ids are kept, newest first; names and prices always come fresh from the API.
 */
import { useSyncExternalStore } from "react";

const KEY = "spekmate-tersimpan";
const MAX_SAVED = 200;
const EMPTY: readonly string[] = [];
let saved: readonly string[] | null = null;
const listeners = new Set<() => void>();

function read(): readonly string[] {
  if (saved) return saved;
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    saved = Array.isArray(stored) ? [...new Set(stored.filter((id): id is string => typeof id === "string" && id !== ""))].slice(0, MAX_SAVED) : EMPTY;
  } catch {
    saved = EMPTY;
  }
  return saved;
}

export function setSaved(next: readonly string[]) {
  saved = next.slice(0, MAX_SAVED);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Storage can be off (private mode). The list then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

export function toggleSaved(id: string) {
  // Start from what is stored now: another tab may have changed it.
  saved = null;
  const current = read();
  setSaved(current.includes(id) ? current.filter((item) => item !== id) : [id, ...current]);
}

/** Another tab saved or removed a laptop. A null key means the storage was cleared. */
function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  saved = null;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** The saved ids, newest first. Null while the page is still being rendered on the server, where they are not known. */
export function useSaved(): readonly string[] | null {
  return useSyncExternalStore<readonly string[] | null>(subscribe, read, () => null);
}
