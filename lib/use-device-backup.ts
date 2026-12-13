"use client";

import { useEffect, useState } from "react";

/**
 * Opt-in copy of a tool's data in localStorage, so it survives a closed tab.
 * Session state stays the working copy; this only mirrors it while the user
 * has the switch on, and hands it back on a fresh visit.
 *
 * Nothing is written until `setRemember(true)` is called, and turning it off
 * deletes the stored copy.
 *
 * @param key       localStorage key for the copy.
 * @param value     Current data; mirrored on every change while remembering.
 * @param restore   Receives the stored copy (unvalidated) on a fresh visit.
 * @param hasSession True when this tab already holds its own session data,
 *                  in which case the stored copy is not restored over it.
 */
export function useDeviceBackup<T>(
  key: string,
  value: T,
  restore: (stored: unknown) => void,
  hasSession: () => boolean,
): [boolean, (on: boolean) => void] {
  const [remember, setRememberState] = useState(false);

  // On mount: if a copy exists the switch was left on, so turn it back on and
  // restore the copy unless this tab already has data of its own.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return;
      // Deliberate: localStorage can only be read after mount, the same
      // one-time external-store load as useSessionState.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRememberState(true);
      if (!hasSession()) restore(JSON.parse(raw));
    } catch {
      // Storage unavailable or the copy is unreadable: carry on without it.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!remember) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable: the session copy still works.
    }
  }, [key, remember, value]);

  function setRemember(on: boolean) {
    setRememberState(on);
    if (!on) {
      try {
        localStorage.removeItem(key);
      } catch {
        // Nothing to remove.
      }
    }
  }

  return [remember, setRemember];
}
