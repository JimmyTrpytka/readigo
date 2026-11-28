import { useEffect, useRef } from "react";
import { repo } from "./services";

/** Aktivní čas výuky od otevření aplikace (pro připomenutí přestávky). */
const sessionLearning = new Map<string, number>();
export const sessionLearningMs = (profileId: string) => sessionLearning.get(profileId) ?? 0;

const IDLE_MS = 60_000;
const FLUSH_MS = 15_000;

/**
 * Počítá aktivní čas (výuka vs. hra). Při nečinnosti > 60 s nebo skryté záložce
 * se počítání pozastaví. Je to orientační údaj, ne ověřený čas čtení.
 */
export function useActiveTime(profileId: string | undefined, kind: "learning" | "play") {
  const total = useRef(0);
  useEffect(() => {
    if (!profileId) return;
    let lastActivity = Date.now();
    let lastTick = Date.now();
    let pending = 0;
    const activity = () => {
      lastActivity = Date.now();
    };
    const tick = () => {
      const now = Date.now();
      const active = document.visibilityState === "visible" && now - lastActivity < IDLE_MS;
      if (active) {
        pending += now - lastTick;
        total.current += now - lastTick;
        if (kind === "learning") sessionLearning.set(profileId, sessionLearningMs(profileId) + (now - lastTick));
      }
      lastTick = now;
    };
    const flush = () => {
      tick();
      if (pending > 0) void repo.addActiveTime(profileId, kind, pending, Date.now());
      pending = 0;
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, activity, { passive: true }));
    const t = window.setInterval(tick, 1000);
    const f = window.setInterval(flush, FLUSH_MS);
    document.addEventListener("visibilitychange", flush);
    return () => {
      events.forEach((e) => window.removeEventListener(e, activity));
      window.clearInterval(t);
      window.clearInterval(f);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [profileId, kind]);
  return total;
}
