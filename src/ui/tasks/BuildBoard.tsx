import { useRef, useState } from "react";
import { audio } from "../../app/services";
import { useT } from "../../i18n";
import { IconUndo } from "../icons";

interface Props {
  /** Správné pořadí (pro nápovědu a ukázání řešení). */
  solution: string[];
  options: string[];
  check: (sequence: string[]) => boolean;
  onResult: (correct: boolean) => void;
  revealed: boolean;
  locked: boolean;
  /** Kolikrát byla použita nápověda „polož další dílek“. */
  placeHints: number;
  variant?: "syllable" | "letter" | "word";
  /** Oddělovač mezi sloty (u slov ve větě mezera). */
  joiner?: "dash" | "space" | "none";
}

const SAME = (a: string, b: string) => a.toLocaleLowerCase("cs-CZ") === b.toLocaleLowerCase("cs-CZ");

/**
 * Skládání z dílků: přetažení (pointer events), klepnutí i klávesnice
 * (dílky jsou tlačítka). Dílky se identifikují indexem – i duplicitní písmena.
 */
export function BuildBoard({ solution, options, check, onResult, revealed, locked, placeHints, variant = "syllable", joiner = "dash" }: Props) {
  const t = useT();
  const [slots, setSlots] = useState<(number | null)[]>(() => solution.map(() => null));
  const [wrong, setWrong] = useState(false);
  const [drag, setDrag] = useState<{ tile: number; x: number; y: number; moved: boolean } | null>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const used = new Set(slots.filter((s): s is number => s !== null));
  const busy = locked || revealed || wrong;

  // ukázání řešení po opakovaných chybách – odvozeno při renderu
  const solutionSlots = (() => {
    const taken = new Set<number>();
    return solution.map((piece) => {
      const idx = options.findIndex((o, i) => !taken.has(i) && SAME(o, piece));
      taken.add(idx);
      return idx;
    });
  })();
  const shown = revealed ? solutionSlots : slots;

  /** Zapíše nové sloty a při zaplnění hned vyhodnotí (v obsluze události, ne v efektu). */
  const commit = (next: (number | null)[]) => {
    setSlots(next);
    if (next.some((s) => s === null)) return;
    const seq = next.map((s) => options[s!]!);
    if (check(seq)) {
      onResult(true);
      return;
    }
    setWrong(true);
    window.setTimeout(() => {
      setSlots(next.map((s, i) => (s !== null && SAME(options[s]!, solution[i]!) ? s : null)));
      setWrong(false);
      onResult(false);
    }, 1000);
  };

  // nápověda: polož další správný dílek (úprava stavu při změně propu, bez efektu)
  const [appliedHints, setAppliedHints] = useState(placeHints);
  if (appliedHints !== placeHints) {
    setAppliedHints(placeHints);
    const next = slots.map((s, i) => (s !== null && !SAME(options[s]!, solution[i]!) ? null : s));
    const pos = next.findIndex((s) => s === null);
    if (pos >= 0) {
      const inUse = new Set(next.filter((s): s is number => s !== null));
      const idx = options.findIndex((o, i) => !inUse.has(i) && SAME(o, solution[pos]!));
      if (idx >= 0) next[pos] = idx;
    }
    setSlots(next);
  }

  const place = (tile: number, slotIdx?: number) => {
    if (busy || used.has(tile)) return;
    audio.effect("tap");
    const next = slots.slice();
    const target = slotIdx ?? next.findIndex((s) => s === null);
    if (target < 0) return;
    next[target] = tile;
    commit(next);
  };

  const unplace = (slotIdx: number) => {
    if (busy) return;
    setSlots((cur) => cur.map((s, i) => (i === slotIdx ? null : s)));
  };

  // ---------- drag ----------
  const onPointerDown = (e: React.PointerEvent, tile: number) => {
    if (busy || used.has(tile)) return;
    startRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ tile, x: e.clientX, y: e.clientY, moved: false });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag || !startRef.current) return;
    const moved = drag.moved || Math.hypot(e.clientX - startRef.current.x, e.clientY - startRef.current.y) > 10;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    if (!d.moved) {
      place(d.tile);
      return;
    }
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-slot]");
    if (el && boardRef.current?.contains(el)) {
      const idx = Number(el.dataset.slot);
      if (slots[idx] === null) place(d.tile, idx);
      else {
        // výměna: dílek ze slotu se vrátí do nabídky
        audio.effect("tap");
        commit(slots.map((s, i) => (i === idx ? d.tile : s)));
      }
    }
  };

  const sep = joiner === "dash" ? "–" : joiner === "space" ? " " : "";

  return (
    <div className={`build build-${variant}`} ref={boardRef}>
      <div className={`slots ${wrong ? "slots-wrong anim-shake" : ""} ${revealed ? "slots-revealed" : ""}`} aria-live="polite">
        {shown.map((s, i) => (
          <span key={i} className="slot-wrap">
            {i > 0 && sep.trim() && (
              <span className="slot-sep" aria-hidden>
                {sep}
              </span>
            )}
            <button
              type="button"
              data-slot={i}
              className={`bslot ${s !== null ? "bslot-filled" : ""} ${wrong && s !== null && !SAME(options[s]!, solution[i]!) ? "bslot-bad" : ""}`}
              onClick={() => s !== null && unplace(i)}
              aria-label={s !== null ? options[s] : `${i + 1}`}
              disabled={busy && s === null}
            >
              {s !== null ? <span className="read">{options[s]}</span> : <span className="bslot-empty" aria-hidden />}
              {wrong && s !== null && !SAME(options[s]!, solution[i]!) && (
                <span className="bad-mark" aria-hidden>
                  ↺
                </span>
              )}
            </button>
          </span>
        ))}
      </div>
      <div className="tiles" role="group" aria-label={t("mission.tapToPlace")}>
        {options.map((o, i) => (
          <button
            type="button"
            key={i}
            className={`tile ${used.has(i) ? "tile-used" : ""} ${drag?.tile === i && drag.moved ? "tile-dragging" : ""}`}
            disabled={busy || used.has(i)}
            onPointerDown={(e) => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                place(i);
              }
            }}
            data-value={o}
          >
            <span className="read">{o}</span>
          </button>
        ))}
        {slots.some((s) => s !== null) && !busy && (
          <button type="button" className="btn btn-icon btn-quiet" onClick={() => setSlots(solution.map(() => null))} aria-label={t("mission.clear")}>
            <IconUndo />
          </button>
        )}
      </div>
      {drag?.moved && (
        <div className="tile tile-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden>
          <span className="read">{options[drag.tile]}</span>
        </div>
      )}
    </div>
  );
}
