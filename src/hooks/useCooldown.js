import { useCallback, useEffect, useState } from "react";

const storageKey = (key) => `pianoDiary:cooldown:${key}`;

const readEnd = (key) => {
  try {
    return Number(sessionStorage.getItem(storageKey(key))) || 0;
  } catch {
    return 0;
  }
};

// A countdown that survives page refreshes (kept in sessionStorage).
// Returns [secondsRemaining, start(seconds)].
export function useCooldown(key) {
  const [end, setEnd] = useState(() => readEnd(key));
  const [now, setNow] = useState(() => Date.now());

  // A different key (e.g. a different email address) has its own countdown.
  useEffect(() => {
    setEnd(readEnd(key));
    setNow(Date.now());
  }, [key]);

  useEffect(() => {
    if (end <= Date.now()) return undefined;
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= end) clearInterval(id);
    }, 500);
    return () => clearInterval(id);
  }, [end]);

  const start = useCallback(
    (seconds) => {
      const nextEnd = Date.now() + seconds * 1000;
      setEnd(nextEnd);
      setNow(Date.now());
      try {
        sessionStorage.setItem(storageKey(key), String(nextEnd));
      } catch {
        // storage unavailable (private mode): the countdown still works until a refresh
      }
    },
    [key]
  );

  return [Math.max(0, Math.ceil((end - now) / 1000)), start];
}

export const formatCountdown = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Supabase only lets one email go to the same address about once a minute.
export const EMAIL_COOLDOWN_SECONDS = 60;
