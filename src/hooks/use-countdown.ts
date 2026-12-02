"use client";

import { type CountdownParts, toCountdownParts } from "@/lib/countdown";
import { getApplicationDeadline } from "@/lib/platform-api";

import { useEffect, useState } from "react";

/** The API caches the config for 60 s, so asking more often gains nothing. */
const REFRESH_MS = 60 * 1000;

/**
 * Time left until applications close, following the season's
 * `applicationDeadline` on the platform's public API (set in the admin), so a
 * new deadline shows within a minute, without a redeploy.
 *
 * There is deliberately no hardcoded fallback date: until the API answers (or
 * if it never does) this returns `null` and the hero keeps the slot empty. A
 * failed or empty refresh keeps the last good deadline rather than blanking
 * it. It is also `null` before mount, since the site is a static export and a
 * `Date.now()` taken during render would be frozen into the HTML.
 */
export const useCountdown = (): CountdownParts | null => {
  const [deadlineMs, setDeadlineMs] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const refresh = () =>
      getApplicationDeadline()
        .then((ms) => {
          if (!cancelled && ms !== null) setDeadlineMs(ms);
        })
        .catch((error) => {
          console.error("Couldn't load the application deadline:", error);
        });
    refresh();
    const interval = setInterval(refresh, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    setNow(Date.now());
    // Minutes are the smallest unit shown; a second's lag is plenty.
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (deadlineMs === null || now === null) return null;
  return toCountdownParts(deadlineMs - now);
};
