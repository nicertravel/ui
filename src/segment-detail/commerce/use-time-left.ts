import { useEffect, useState } from "react";

import { timeLeft } from "./pending-orders";

/**
 * A deadline counting down, a second at a time: "08:12" while it runs, null
 * once it has passed or when there is none. The clock stops with it.
 */
export const useTimeLeft = (until: string | null | undefined) => {
  const deadline = until ? Date.parse(until) : Number.NaN;
  const [now, setNow] = useState(Date.now);
  const running = Number.isFinite(deadline) && deadline > now;

  useEffect(() => {
    if (!running) {
      return;
    }

    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  return {
    /** The deadline came and went while on screen. */
    expired: Number.isFinite(deadline) && !running,
    left: running ? timeLeft(deadline - now) : null,
  };
};
