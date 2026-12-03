import { useEffect, useRef, useState } from "react";
import { navigate } from "../../app/router";
import { audio, getPack } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { useActiveTime } from "../../app/useActiveTime";
import { rewardConfigFor } from "../../domain/economy/types";
import { credit } from "../../domain/economy/rewards";
import { createRng, shuffle } from "../../domain/util/random";
import { useT } from "../../i18n";
import { BackButton, CoinPill, Confetti, Feedback, fontClass, Picture, SpeakButton, Sticker } from "../common";
import { IconBook, IconCheck, IconLock, IconStar } from "../icons";
import { PetSvg } from "../pet/PetSvg";

// ---------- Album slov ----------
export function Album() {
  const t = useT();
  const profile = useActive();
  const pack = getPack(profile.settings.teachingLang);
  const words = pack.words.filter((w) => w.image);
  const count = words.filter((w) => profile.album[w.id]).length;
  return (
    <main className="screen bg-sky">
      <div className="container stack">
        <div className="topbar">
          <BackButton to="home" />
          <h1 className="title">{t("album.title")}</h1>
          <span className="spacer" />
          <span className="pill">{t("album.count", { n: count, total: words.length })}</span>
        </div>
        {count === 0 && <p className="card">{t("album.empty")}</p>}
        <section className="card stack" aria-label={t("album.stickers")} data-testid="stickers">
          <h2>
            {t("album.stickers")}{" "}
            <small className="pill">
              {Object.keys(profile.stickers ?? {}).filter((id) => pack.hunts.some((h) => h.id === id)).length}/{pack.hunts.length}
            </small>
          </h2>
          <p className="hint">{t("album.stickersHint")}</p>
          <div className="sticker-grid">
            {pack.hunts.map((h) => (
              <Sticker key={h.id} id={h.id} locked={profile.stickers?.[h.id] === undefined} />
            ))}
          </div>
        </section>
        <div className="album-grid">
          {words.map((w) => {
            const card = profile.album[w.id];
            if (!card)
              return (
                <div key={w.id} className="album-card locked" aria-label={t("album.locked")}>
                  <IconLock />
                </div>
              );
            return (
              <button
                key={w.id}
                className={`album-card ${card.mastered ? "gold" : ""}`}
                onClick={() => void audio.say(w.audioKey, { fallbackText: w.text })}
                aria-label={`${w.text}${card.mastered ? `, ${t("album.mastered")}` : ""}`}
              >
                <Picture id={w.image!} />
                <span className="read">{w.text}</span>
                {card.mastered && <IconStar className="gold-star" />}
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}

// ---------- Kouzelná kniha ----------
export function Book({ chapter }: { chapter?: number }) {
  const t = useT();
  const profile = useActive();
  const pack = getPack(profile.settings.teachingLang);
  const pet = profile.pet!;
  if (chapter) {
    const ch = pack.chapters[chapter - 1];
    if (!ch || !profile.chapters.includes(chapter)) {
      navigate("book", true);
      return null;
    }
    return (
      <main className="screen book-screen">
        <div className="container narrow stack">
          <div className="topbar">
            <BackButton to="book" />
            <span className="spacer" />
            <SpeakButton audioKey={ch.audioKey} label={t("book.listen")} />
          </div>
          <article className="book-page">
            <h1 className="read">{ch.title}</h1>
            {ch.sentences.map((s, i) => (
              <p key={i} className="read story-line">
                {s}
              </p>
            ))}
            <div className="book-pet">
              <PetSvg species={pet.species} color={pet.color} stage={pet.stage} wearing={pet.wearing} abilities={pet.abilities} pose="cheer" />
            </div>
          </article>
        </div>
      </main>
    );
  }
  return (
    <main className="screen book-screen">
      <div className="container narrow stack">
        <div className="topbar">
          <BackButton to="home" />
          <h1 className="title">{t("book.title")}</h1>
        </div>
        <p className="card">{t("book.intro", { name: pet.name })}</p>
        <div className="chapters">
          {pack.chapters.map((ch, i) => {
            const n = i + 1;
            const open = profile.chapters.includes(n);
            return (
              <button key={ch.id} className={`chapter ${open ? "" : "locked"}`} disabled={!open} onClick={() => navigate(`book/${n}`)}>
                <span className="chapter-num">{n}</span>
                <span className="read">{open ? ch.title : t("book.locked", { n })}</span>
                {open ? <IconBook /> : <IconLock />}
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}

// ---------- Čtení s rodičem ----------
export function ReadAloud() {
  const t = useT();
  const profile = useActive();
  const { updateActive } = useApp();
  useActiveTime(profile.id, "learning");
  const pack = getPack(profile.settings.teachingLang);
  const level = profile.settings.startLevel;
  const texts = pack.readAloud;
  const [idx, setIdx] = useState(() => Math.max(0, texts.findIndex((x) => x.level >= level)));
  const text = texts[idx]!;
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    void audio.say("readaloud.prompt");
  }, []);

  const confirm = async () => {
    setHolding(false);
    setDone(true);
    audio.effect("fanfare");
    await updateActive((p) => {
      const config = rewardConfigFor(p.settings);
      const { wallet } = credit(p.wallet, { coins: config.perReadAloud, xp: 1 }, config, Date.now());
      return { ...p, wallet, readAloudDone: { ...p.readAloudDone, [text.id]: (p.readAloudDone[text.id] ?? 0) + 1 }, updatedAt: Date.now() };
    });
  };
  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => void confirm(), 1500);
  };
  const cancel = () => {
    setHolding(false);
    if (timer.current) window.clearTimeout(timer.current);
  };

  return (
    <main className={`screen bg-warm ${fontClass(profile.settings.font)}`}>
      {done && <Confetti />}
      <div className="container narrow stack">
        <div className="topbar">
          <BackButton to="home" />
          <h1 className="title">{t("readAloud.title")}</h1>
          <span className="spacer" />
          <CoinPill coins={profile.wallet.coins} />
        </div>
        <p className="center">{t("readAloud.instruction")}</p>
        <div className="tabs center" role="tablist" aria-label={t("readAloud.choose")}>
          {texts.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              className="tab"
              aria-selected={i === idx}
              onClick={() => {
                setIdx(i);
                setDone(false);
              }}
            >
              {x.title}
              {profile.readAloudDone[x.id] ? " ✓" : ""}
            </button>
          ))}
        </div>
        <article className="book-page">
          <h2 className="read">{text.title}</h2>
          {text.sentences.map((s, i) => (
            <p key={i} className="read story-line big">
              {s}
            </p>
          ))}
        </article>
        {done ? (
          <Feedback kind="ok">{t("readAloud.thanks")}</Feedback>
        ) : (
          <div className="stack center-col">
            <small className="hint">{t("readAloud.parentConfirm")}</small>
            <button
              className={`btn btn-primary btn-big hold-btn ${holding ? "holding" : ""}`}
              onPointerDown={start}
              onPointerUp={cancel}
              onPointerLeave={cancel}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !holding) start();
              }}
              onKeyUp={cancel}
              data-testid="read-confirm"
            >
              <IconCheck /> {t("readAloud.hold")}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

// ---------- Výlet: čtení v péči ----------
export function Trip() {
  const t = useT();
  const profile = useActive();
  const pack = getPack(profile.settings.teachingLang);
  const pet = profile.pet!;
  const [round] = useState(() => {
    const rng = createRng(Date.now() & 0xffffffff);
    const known = pack.words.filter((w) => w.image && w.level <= Math.max(2, profile.settings.startLevel));
    const pool = shuffle(known, rng).slice(0, 6);
    return { need: pool.slice(0, 2), all: shuffle(pool, rng) };
  });
  const [packed, setPacked] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const complete = round.need.every((w) => packed.includes(w.id));

  useEffect(() => {
    void audio.say("trip.instruction");
  }, []);

  return (
    <main className={`screen bg-meadow ${fontClass(profile.settings.font)}`}>
      {complete && <Confetti />}
      <div className="container narrow stack">
        <div className="topbar">
          <BackButton to="home" />
          <h1 className="title">{t("trip.title")}</h1>
        </div>
        <p>{t("trip.instruction")}</p>
        <div className="trip">
          <div className="note card">
            <p>{t("trip.note")}</p>
            <ul>
              {round.need.map((w) => (
                <li key={w.id} className="read">
                  {packed.includes(w.id) ? <IconCheck className="inline-icon" /> : "•"} {w.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="backpack">
            <PetSvg species={pet.species} color={pet.color} stage={pet.stage} wearing={pet.wearing} pose={complete ? "cheer" : "idle"} />
          </div>
        </div>
        <div className="options options-picture options-n6">
          {round.all.map((w) => {
            const isPacked = packed.includes(w.id);
            return (
              <button
                key={w.id}
                className={`option ${isPacked ? "option-ok" : ""} ${wrong === w.id ? "option-bad anim-shake" : ""}`}
                disabled={isPacked || complete}
                onClick={() => {
                  if (round.need.some((n) => n.id === w.id)) {
                    audio.effect("correct");
                    setPacked((p) => [...p, w.id]);
                  } else {
                    audio.effect("retry");
                    setWrong(w.id);
                    window.setTimeout(() => setWrong(null), 600);
                  }
                }}
              >
                <Picture id={w.image!} className="option-pic" />
              </button>
            );
          })}
        </div>
        {complete && (
          <>
            <Feedback kind="ok">{t("trip.packed")}</Feedback>
            <button className="btn btn-primary btn-big" onClick={() => navigate("home")}>
              {t("common.done")}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
