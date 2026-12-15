import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Opt-in copy of a tool's data in the phone's storage, so it survives closing
 * the app. This is the app's only saved data; it mirrors the website's
 * "Remember this negotiation on this device".
 *
 * Nothing is written until `setRemember(true)` is called, and turning it off
 * deletes the stored copy.
 *
 * @param key        Storage key for the copy.
 * @param value      Current data; mirrored on every change while remembering.
 * @param restore    Receives the stored copy (unvalidated) when the app starts.
 * @param hasCurrent True when the screen already holds data of its own, in
 *                   which case the stored copy is not restored over it.
 */
export function useDeviceBackup<T>(
  key: string,
  value: T,
  restore: (stored: unknown) => void,
  hasCurrent: () => boolean,
): [boolean, (on: boolean) => void] {
  const [remember, setRememberState] = useState(false);

  // A stored copy means the switch was left on: turn it back on and restore.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (cancelled || raw === null) return;
        setRememberState(true);
        if (!hasCurrent()) restore(JSON.parse(raw));
      })
      .catch(() => {
        // Storage unavailable or the copy is unreadable: carry on without it.
      });
    return () => {
      cancelled = true;
    };
    // Runs once per key; restore and hasCurrent are read at that moment only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const serialized = JSON.stringify(value);
  useEffect(() => {
    if (!remember) return;
    AsyncStorage.setItem(key, serialized).catch(() => {
      // Storage full or unavailable: the on-screen copy still works.
    });
  }, [key, remember, serialized]);

  function setRemember(on: boolean) {
    setRememberState(on);
    if (!on) AsyncStorage.removeItem(key).catch(() => {});
  }

  return [remember, setRemember];
}
