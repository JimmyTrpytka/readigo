import { useEffect, useMemo, useState } from "react";
import type { Pet } from "../../domain/profile/types";
import { useT, type UiKey } from "../../i18n";
import { type PetPose, PetSvg } from "./PetSvg";

/**
 * Parťák během mise: mazlíček vedle úlohy, který mluví v bublině, reaguje
 * na odpovědi a s dítětem sbírá společnou energii (srdíčka). Nikdy se
 * nemračí ani nesmutní – při chybě povzbudí.
 *
 * Bublina má dva řádky: hlavní = přesně to, co zazní nahlas (pochvala,
 * povzbuzení), menší = vlastní poznámka zvířátka (k tématu, pozdrav…).
 */
export type BuddyEvent =
  | { kind: "start"; childName: string }
  | { kind: "correct"; streak: number; text?: string; note?: string; full?: boolean }
  | { kind: "retry"; text?: string }
  | { kind: "reveal" }
  | { kind: "tap" }
  | { kind: "chat"; text: string };

const TAP_KEYS = ["buddy.tap.1", "buddy.tap.2", "buddy.tap.3", "buddy.tap.4"];

/** Řada správných odpovědí, od které parťák tancuje. */
export const STREAK_DANCE = 3;

interface Reaction {
  pose: PetPose;
  text?: UiKey;
  vars?: Record<string, string>;
  say?: string;
  note?: string;
  hearts: boolean;
  dance: boolean;
  ms: number;
}

function reaction(ev: BuddyEvent, n: number): Reaction {
  switch (ev.kind) {
    case "start":
      return { pose: "cheer", text: "buddy.hello", vars: { child: ev.childName }, hearts: false, dance: false, ms: 2600 };
    case "correct": {
      const streak = ev.streak >= STREAK_DANCE && ev.streak % STREAK_DANCE === 0;
      return {
        pose: "cheer",
        text: streak ? "buddy.streak" : "buddy.correct",
        say: streak ? undefined : ev.text,
        // poslední úloha = plná energie → společná oslava
        note: ev.full ? undefined : ev.note,
        hearts: true,
        dance: streak || !!ev.full,
        ms: ev.full ? 2600 : 1600,
      };
    }
    case "retry":
      return { pose: "think", text: "mission.retry", say: ev.text, hearts: false, dance: false, ms: 2200 };
    case "reveal":
      return { pose: "idle", text: "mission.reveal", hearts: false, dance: false, ms: 2600 };
    case "tap":
      return { pose: "giggle", text: TAP_KEYS[n % TAP_KEYS.length] as UiKey, hearts: true, dance: false, ms: 1600 };
    case "chat":
      return { pose: "idle", say: ev.text, hearts: false, dance: false, ms: 2600 };
  }
}

export function Buddy({
  pet,
  event,
  eventId,
  onTap,
  energy,
  thinking,
}: {
  pet: Pet;
  event: BuddyEvent | null;
  eventId: number;
  onTap: () => void;
  /** Společná energie mise: hotové úlohy / všechny úlohy. */
  energy: { done: number; total: number };
  /** Dítě dlouho přemýšlí → zvířátko přemýšlí s ním (bez bubliny). */
  thinking?: boolean;
}) {
  const t = useT();
  const [active, setActive] = useState<{ id: number; r: Reaction; full: boolean } | null>(null);

  // nová událost → nová reakce; po chvíli se parťák vrátí do klidu
  useEffect(() => {
    if (!event) return;
    const r = reaction(event, eventId);
    const full = event.kind === "correct" && !!event.full;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reakce je odvozená z externí události (odpověď v úloze)
    setActive({ id: eventId, r, full });
    const h = window.setTimeout(() => setActive((a) => (a?.id === eventId ? null : a)), r.ms);
    return () => window.clearTimeout(h);
  }, [event, eventId]);

  const hearts = useMemo(() => Array.from({ length: 5 }, (_, i) => i), []);
  const r = active?.r;
  const main = r ? (r.say ?? (r.text ? t(r.text, { name: pet.name, ...(r.vars ?? {}) }) : "")) : "";
  const note = active?.full ? t("buddy.together") : r?.note;
  const pose: PetPose = r?.pose ?? (thinking ? "think" : "idle");

  return (
    <div className={`buddy ${r?.dance ? "buddy-dance" : ""} ${energy.done >= energy.total ? "buddy-full" : ""}`}>
      {r && (
        <div className="buddy-bubble" key={`b${active!.id}`} role="status" aria-live="polite" data-testid="buddy-bubble">
          <span className="buddy-say">{main}</span>
          {note && <small className="buddy-note">{note}</small>}
        </div>
      )}
      <button className="buddy-pet" onClick={onTap} aria-label={t("buddy.tapLabel", { name: pet.name })} data-testid="buddy">
        <PetSvg
          species={pet.species}
          color={pet.color}
          stage={pet.stage}
          wearing={pet.wearing}
          abilities={pet.abilities}
          pose={pose}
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
      <div
        className="buddy-energy"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={energy.total}
        aria-valuenow={energy.done}
        aria-label={t("buddy.energy", { name: pet.name })}
        data-testid="buddy-energy"
      >
        {Array.from({ length: energy.total }, (_, i) => (
          <i key={i} className={i < energy.done ? "on" : ""} aria-hidden>
            ♥
          </i>
        ))}
      </div>
    </div>
  );
}
