import { type ReactNode, useEffect, useMemo, useState } from "react";
import { ITEM_ART } from "../art/items";
import { WORD_ART } from "../art/words";
import { CS_HUNTS } from "../content/cs/hunts";
import { useT } from "../i18n";
import { navigate } from "../app/router";
import { audio } from "../app/services";
import { Coin, IconBack, IconSpeaker, OkBadge, RetryBadge } from "./icons";

export function Picture({ id, className, title }: { id: string; className?: string; title?: string }) {
  const A = WORD_ART[id];
  if (!A) return <div className={className} aria-hidden />;
  return <A className={className} title={title} />;
}

export function ItemPicture({ id, className, title }: { id: string; className?: string; title?: string }) {
  const A = ITEM_ART[id];
  if (!A) return <div className={className} aria-hidden />;
  return <A className={className} title={title} />;
}

export function CoinPill({ coins }: { coins: number }) {
  const t = useT();
  return (
    <span className="pill" data-testid="coins" aria-label={t("common.coins", { n: coins })}>
      <Coin />
      <span aria-hidden>{coins}</span>
    </span>
  );
}

export function BackButton({ to, label }: { to: string; label?: string }) {
  const t = useT();
  return (
    <button
      className="btn btn-icon btn-quiet"
      onClick={() => {
        audio.effect("tap");
        navigate(to);
      }}
      aria-label={label ?? t("common.back")}
    >
      <IconBack />
    </button>
  );
}

/** Tlačítko poslechu – zobrazí se jen když zvuk opravdu může zaznít. */
export function SpeakButton({
  audioKey,
  text,
  vars,
  label,
  className = "btn btn-icon btn-sun",
  onPlayed,
}: {
  audioKey?: string;
  text?: string;
  vars?: Record<string, string>;
  label: string;
  className?: string;
  onPlayed?: () => void;
}) {
  const can = audioKey ? audio.canSay(audioKey) || (!!text && audio.getVoiceStatus() === "ready") : audio.getVoiceStatus() === "ready";
  if (!can) return null;
  return (
    <button
      className={className}
      aria-label={label}
      onClick={() => {
        if (audioKey) void audio.say(audioKey, { vars, fallbackText: text });
        else if (text) audio.speak(text);
        onPlayed?.();
      }}
    >
      <IconSpeaker />
    </button>
  );
}

export function Feedback({ kind, children }: { kind: "ok" | "retry" | "info"; children: ReactNode }) {
  return (
    <div className={`feedback ${kind}`} role="status" aria-live="polite">
      {kind === "ok" ? <OkBadge /> : kind === "retry" ? <RetryBadge /> : null}
      <span>{children}</span>
    </div>
  );
}

const CONFETTI_COLORS = ["#FFC94D", "#FF7A6B", "#5CC17A", "#7CC8FF", "#A99BFF", "#FFB3C7"];

/** Krátká neblokující oslava. */
export function Confetti({ count = 36 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 97) % 100,
        delay: ((i * 37) % 60) / 100,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rot: (i * 53) % 180,
      })),
    [count],
  );
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <i
          key={i}
          style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, transform: `rotate(${p.rot}deg)` }}
        />
      ))}
    </div>
  );
}

export function Modal({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

/** Dvoukrokové potvrzení přímo na stránce (žádné window.confirm). */
export function ConfirmButton({
  children,
  confirmText,
  onConfirm,
  className = "btn btn-danger",
}: {
  children: ReactNode;
  confirmText: string;
  onConfirm: () => void;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      className={className}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmText : children}
    </button>
  );
}

/** Text ke čtení s volitelným dělením na slabiky. */
export function ReadText({ text, syllables, separators }: { text: string; syllables?: string[]; separators?: boolean }) {
  if (separators && syllables && syllables.length > 1) {
    return (
      <span className="read syllables" aria-label={text}>
        {syllables.map((s, i) => (
          <span key={i} className={`syl syl-${i % 2}`} aria-hidden>
            {s}
          </span>
        ))}
      </span>
    );
  }
  return <span className="read">{text}</span>;
}

/** CSS třída obrazovky podle zvoleného písma (velká / malá / obojí). */
export function fontClass(font: string): string {
  return font === "print-upper" ? "font-upper" : font === "print-lower" ? "font-lower" : "";
}

/** Potvrzovací okno se dvěma velkými tlačítky (žádné window.confirm). */
export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  text?: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal onClose={onCancel} label={title}>
      <div className="confirm-dialog stack">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        <div className="confirm-actions">
          <button className="btn btn-primary btn-big" onClick={onCancel} data-testid="confirm-cancel" autoFocus>
            {cancelLabel}
          </button>
          <button className="btn btn-big" onClick={onConfirm} data-testid="confirm-ok">
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Nálepka za téma nebo písmeno z „Najdi všechna slova“. */
export function Sticker({ id, locked }: { id: string; locked?: boolean }) {
  const hunt = HUNT_BY_ID.get(id);
  if (!hunt) return null;
  return (
    <div className={`sticker ${locked ? "locked" : ""} sticker-${hunt.kind}`} aria-label={hunt.label} title={hunt.label}>
      {hunt.kind === "topic" && hunt.icon ? (
        WORD_ART[hunt.icon] ? (
          <Picture id={hunt.icon} />
        ) : (
          <ItemPicture id={hunt.icon} />
        )
      ) : (
        <span className="sticker-letter">{(hunt.grapheme ?? hunt.label).split("|")[0]!.toLocaleUpperCase("cs")}</span>
      )}
      <span className="sticker-name">{hunt.label}</span>
    </div>
  );
}
const HUNT_BY_ID = new Map(CS_HUNTS.map((h) => [h.id, h]));
