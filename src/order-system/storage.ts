import { seedState } from "./seed";
import type { OrderSystemState } from "./types";

const STORAGE_KEY = "easonlin122-order-system-state";
const SESSION_KEY = "easonlin122-order-system-session";

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function loadState(): OrderSystemState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return deepClone(seedState);

  try {
    return JSON.parse(raw) as OrderSystemState;
  } catch {
    return deepClone(seedState);
  }
}

export function saveState(state: OrderSystemState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadSessionUserId(): string | null {
  return window.localStorage.getItem(SESSION_KEY);
}

export function saveSessionUserId(userId: string | null) {
  if (!userId) {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }

  window.localStorage.setItem(SESSION_KEY, userId);
}

export function resetState(): OrderSystemState {
  const next = deepClone(seedState);
  saveState(next);
  return next;
}
