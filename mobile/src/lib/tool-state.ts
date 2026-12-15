import { useState } from "react";

/**
 * Tool inputs are kept in memory for as long as the app is running, so they
 * survive moving between tools, and are gone once the app is fully closed.
 * This is the app's counterpart to the website's per-tab session storage,
 * and it uses the same key names (for example "tool:contingency:settlement").
 * Nothing is written to the device.
 */
const store = new Map<string, unknown>();

export function useToolState<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => (store.has(key) ? (store.get(key) as T) : initial));

  function set(next: T) {
    store.set(key, next);
    setValue(next);
  }

  return [value, set];
}

/**
 * Set a tool's stored value from outside that tool, for hand-offs such as
 * the W-2/1099 calculator filling in the tax estimator before opening it.
 */
export function setToolValue(key: string, value: unknown) {
  store.set(key, value);
}

/** Forget every stored value whose key starts with `prefix` (Clear All). */
export function clearToolKeys(prefix: string) {
  for (const key of [...store.keys()]) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
