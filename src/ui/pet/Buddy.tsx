import { useEffect, useMemo, useState } from "react";
import type { Pet } from "../../domain/profile/types";
import { useT, type UiKey } from "../../i18n";
import { type PetPose, PetSvg } from "./PetSvg";

/**
 * Parťák během mise: větší mazlíček v rohu obrazovky, který mluví v bublině
 * a reaguje na odpovědi. Nikdy se nemračí ani nesmutní – při chybě povzbudí.
 */
export type BuddyEvent =
  | { kind: "start" }
  | { kind: "correct"; streak: number; text?: string }
  | { kind: "retry"; text?: string }
  | { kind: "reveal" }
  | { kind: "tap" };

const TAP_KEYS = ["buddy.tap.1", "buddy.tap.2", "buddy.tap.3", "buddy.tap.4"];

/** Řada správných odpovědí, od které parťák tancuje. */
export const STREAK_DANCE = 3;

/** text = klíč překladu, say = přesně to, co zaznělo (bublina = hlas). */
function reaction(ev: BuddyEvent, n: number): { pose: PetPose; text: UiKey; say?: string; hearts: boolean; dance: boolean; ms: number } {
  switch (ev.kind) {
    case "start":
      return { pose: "cheer", text: "buddy.start", hearts: false, dance: false, ms: 2200 };
    case "correct": {
      const streak = ev.streak >= STREAK_DANCE && ev.streak % STREAK_DANCE === 0;
      return {
        pose: "cheer",
        text: streak ? "buddy.streak" : "buddy.correct",
        say: streak ? undefined : ev.text,
        hearts: true,
        dance: streak,
        ms: 1600,
      };
    }
    case "retry":
      return { pose: "think", text: "mission.retry", say: ev.text, hearts: false, dance: false, ms: 2200 };
    case "reveal":
      return { pose: "idle", text: "mission.reveal", hearts: false, dance: false, ms: 2600 };
    case "tap":
      return { pose: "giggle", text: TAP_KEYS[n % TAP_KEYS.length] as UiKey, hearts: true, dance: false, ms: 1600 };
  }
}

export function Buddy({ pet, event, eventId, onTap }: { pet: Pet; event: BuddyEvent | null; eventId: number; onTap: () => void }) {
  const t = useT();
  const [active, setActive] = useState<{ id: number; r: ReturnType<typeof reaction> } | null>(null);

  // nová událost → nová reakce; po chvíli se parťák vrátí do klidu
  useEffect(() => {
    if (!event) return;
    const r = reaction(event, eventId);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reakce je odvozená z externí události (odpověď v úloze)
    setActive({ id: eventId, r });
    const h = window.setTimeout(() => setActive((a) => (a?.id === eventId ? null : a)), r.ms);
    return () => window.clearTimeout(h);
  }, [event, eventId]);

  const hearts = useMemo(() => Array.from({ length: 5 }, (_, i) => i), []);
  const r = active?.r;

  return (
    <div className={`buddy ${r?.dance ? "buddy-dance" : ""}`}>
      {r && (
        <div className="buddy-bubble" key={`b${active!.id}`} role="status" aria-live="polite" data-testid="buddy-bubble">
          {r.say ?? t(r.text, { name: pet.name })}
        </div>
      )}
      <button className="buddy-pet" onClick={onTap} aria-label={t("buddy.tapLabel", { name: pet.name })} data-testid="buddy">
        <PetSvg
          species={pet.species}
          color={pet.color}
          stage={pet.stage}
          wearing={pet.wearing}
          abilities={pet.abilities}
          pose={r?.pose ?? "idle"}
          poseKey={active?.id ?? 0}
        />
        {r?.hearts && (
          <span className="buddy-hearts" key={`h${active!.id}`} aria-hidden>
            {hearts.map((i) => (
              <i key={i} style={{ left: `${15 + i * 17}%`, animationDelay: `${i * 0.08}s` }}>
                {i % 2 ? "★" : "♥"}
              </i>
            ))}
          </span>
        )}
      </button>
    </div>
  );
}
