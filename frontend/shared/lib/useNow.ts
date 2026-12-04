import { useEffect, useState } from "react";

const CLOCK_TICK_MS = 30_000;

/**
 * Current time, refreshed every 30 seconds, so open/closed flags update when
 * a restaurant opens or closes while the page is open.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), CLOCK_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
