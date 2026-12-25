"use client";

/** The laptops ticked for comparing. Kept for this browser tab only, so it survives moving between pages. */
import { useSyncExternalStore } from "react";
import { MAX_COMPARE, type ComparePick } from "./compare";

const KEY = "spekmate-bandingkan";
const EMPTY: readonly ComparePick[] = [];
let picks: readonly ComparePick[] | null = null;
const listeners = new Set<() => void>();

function isPick(value: unknown): value is ComparePick {
  return typeof value === "object" && value !== null && typeof (value as ComparePick).id === "string" && typeof (value as ComparePick).name === "string";
}

function read(): readonly ComparePick[] {
  if (picks) return picks;
  try {
    const saved: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "[]");
    picks = Array.isArray(saved) ? saved.filter(isPick).slice(0, MAX_COMPARE) : EMPTY;
  } catch {
    picks = EMPTY;
  }
  return picks;
}

export function setPicks(next: readonly ComparePick[]) {
  picks = next.slice(0, MAX_COMPARE);
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(picks));
  } catch {
    // Storage can be off (private mode). The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

export function togglePick(pick: ComparePick) {
  const current = read();
  if (current.some((item) => item.id === pick.id)) setPicks(current.filter((item) => item.id !== pick.id));
  else if (current.length < MAX_COMPARE) setPicks([...current, pick]);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function usePicks(): readonly ComparePick[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
