import { Fragment, useEffect, useRef } from "react";
import { isWorldIncluded } from "../../app/features";
import { navigate } from "../../app/router";
import { audio } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { missionCoins } from "../../domain/economy/rewards";
import { rewardConfigFor } from "../../domain/economy/types";
import { getMethod } from "../../domain/methods";
import type { WorldConfig, WorldId } from "../../domain/methods/types";
import { bonusNodeState, isWorldUnlocked, nextNode, nodeState } from "../../domain/progress/progression";
import { useT, type UiKey } from "../../i18n";
import { BackButton, CoinPill, Picture } from "../common";
import { Coin, IconCheck, IconLock, IconStar, IconUndo } from "../icons";
import { PetSvg } from "../pet/PetSvg";
import { DailyQuest } from "./DailyQuest";

const WORLD_ART: Record<WorldId, string[]> = {
  letters: ["auto", "motyl", "sova"],
  firstWords: ["pes", "dum", "mic"],
  syllables: ["les", "sova", "malina"],
  words: ["ryba", "lopata", "koruna"],
  sentences: ["konik", "hora", "voda"],
  stories: ["koruna", "drak", "vila"],
  bonus: ["hvezda", "koruna", "raketa"],
};

/** Klikatá cesta: x-pozice uzlů v procentech. */
const ZIGZAG = [18, 50, 82, 62, 30, 50];

export function MapScreen() {
  const t = useT();
  const profile = useActive();
  const { household } = useApp();
  const method = getMethod(profile.settings.methodId);
  const next = nextNode(profile, method);
  const nextRef = useRef<HTMLButtonElement>(null);
  const pet = profile.pet!;
  const rewards = rewardConfigFor(profile.settings);

  useEffect(() => {
    nextRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, []);

  return (
    <main className="screen bg-sky map-screen">
      <div className="container narrow stack">
        <div className="topbar">
          <BackButton to="home" />
          <h1 className="title">{t("map.title")}</h1>
          <span className="spacer" />
          <CoinPill coins={profile.wallet.coins} />
        </div>

        <DailyQuest />

        {profile.customWords.length >= 3 && (
          <button className="btn btn-lav" onClick={() => navigate("mission/custom/0")}>
            <IconStar /> {t("map.custom")}
          </button>
        )}

        {method.worlds.map((world, wi) => {
          const unlocked = isWorldUnlocked(profile, method, wi);
          const included = isWorldIncluded(household, wi);
          return (
            <Fragment key={world.id}>
            <section
              className={`world world-${world.id} ${unlocked && included ? "" : "world-locked"}`}
              aria-label={t(`map.world.${world.id}` as UiKey)}
            >
              <header className="world-head">
                <div className="world-art" aria-hidden>
                  {WORLD_ART[world.id].map((a) => (
                    <Picture key={a} id={a} />
                  ))}
                </div>
                <div>
                  <span className="world-num">{wi + 1}</span>
                  <h2>{t(`map.world.${world.id}` as UiKey)}</h2>
                  {!included && <span className="tag">{t("map.fullVersion")}</span>}
                </div>
              </header>
              <div className="nodes" style={{ height: world.levels.length * 96 + 20 }}>
                <svg className="path" viewBox={`0 0 100 ${world.levels.length * 96 + 20}`} preserveAspectRatio="none" aria-hidden>
                  <polyline
                    points={world.levels.map((_, n) => `${ZIGZAG[n % ZIGZAG.length]},${n * 96 + 48}`).join(" ")}
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="5"
                    strokeDasharray="2 7"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                {world.levels.map((_, n) => {
                  const state = included ? nodeState(profile, method, wi, n) : "locked";
                  const big = n === world.levels.length - 1;
                  const isNext = next?.worldIdx === wi && next.nodeIndex === n;
                  // odměna je vidět předem, ať dítě ví, co ho čeká
                  const coins = missionCoins(
                    { worldIdx: wi, isBig: big, replay: state === "done", length: profile.settings.missionLength },
                    rewards,
                  );
                  const label = `${big ? t("map.bigMission") : t("map.node", { n: n + 1 })} – ${
                    state === "done" ? t("map.done") : state === "locked" ? t("map.locked") : state === "rest" ? t("map.rest") : ""
                  } – ${t("common.coins", { n: coins })}`;
                  return (
                    <div key={n} className="node-wrap" style={{ left: `${ZIGZAG[n % ZIGZAG.length]}%`, top: n * 96 + 8 }}>
                      {isNext && (
                        <div className="node-pet" aria-hidden>
                          <PetSvg species={pet.species} color={pet.color} stage={pet.stage} wearing={pet.wearing} />
                        </div>
                      )}
                      <button
                        ref={isNext ? nextRef : undefined}
                        className={`node node-${state} ${big ? "node-big" : ""} ${isNext ? "node-next" : ""}`}
                        disabled={state === "locked" || state === "rest"}
                        aria-label={label}
                        data-testid={`node-${world.id}-${n}`}
                        onClick={() => {
                          audio.effect("pop");
                          navigate(`mission/${world.id}/${n}`);
                        }}
                      >
                        {state === "rest" ? (
                          <IconMoon />
                        ) : state === "locked" ? (
                          <IconLock />
                        ) : state === "done" ? (
                          <IconCheck />
                        ) : big ? (
                          <IconStar />
                        ) : (
                          <span>{n + 1}</span>
                        )}
                      </button>
                      <span className={`node-coins ${state === "done" ? "replay" : ""} ${big ? "big" : ""}`} aria-hidden data-testid={`coins-${world.id}-${n}`}>
                        {state === "done" && <IconUndo />}
                        <Coin />
                        {coins}
                      </span>
                      {state === "rest" && <span className="node-rest-note">{t("map.restShort")}</span>}
                    </div>
                  );
                })}
              </div>
              {!unlocked && included && <p className="world-lock-note">{t("map.locked")}</p>}
            </section>
            {(method.bonusWorlds ?? [])
              .filter((b) => b.unlockAfter?.[0] === world.id)
              .map((b) => (
                <BonusWorld key={b.id} world={b} />
              ))}
            </Fragment>
          );
        })}
      </div>
    </main>
  );
}

/** Bonusové mise: nepovinné, procvičují méně obvyklá písmena (CH, X, Y, měkčení). */
function BonusWorld({ world }: { world: WorldConfig }) {
  const t = useT();
  const profile = useActive();
  const method = getMethod(profile.settings.methodId);
  const rewards = rewardConfigFor(profile.settings);
  return (
    <section className="world world-bonus" aria-label={t("map.world.bonus")} data-testid="bonus-world">
      <header className="world-head">
        <div className="world-art" aria-hidden>
          {WORLD_ART.bonus.map((a) => (
            <Picture key={a} id={a} />
          ))}
        </div>
        <div>
          <span className="world-num">★</span>
          <h2>{t("map.world.bonus")}</h2>
          <p className="world-sub">{t("map.bonusHint")}</p>
        </div>
      </header>
      <div className="bonus-nodes">
        {world.levels.map((_, n) => {
          const state = bonusNodeState(profile, method, world, n);
          const coins = missionCoins({ worldIdx: -1, isBig: false, replay: state === "done", length: profile.settings.missionLength }, rewards);
          const label = world.nodeLabels?.[n] ?? String(n + 1);
          return (
            <div key={n} className="node-wrap static">
              <button
                className={`node node-${state} node-bonus`}
                disabled={state === "locked"}
                aria-label={`${t("map.world.bonus")} ${label} – ${state === "locked" ? t("map.locked") : state === "done" ? t("map.done") : ""}`}
                data-testid={`node-bonus-${n}`}
                onClick={() => {
                  audio.effect("pop");
                  navigate(`mission/${world.id}/${n}`);
                }}
              >
                {state === "locked" ? <IconLock /> : <span className="bonus-label">{label}</span>}
              </button>
              <span className={`node-coins ${state === "done" ? "replay" : ""}`} aria-hidden>
                {state === "done" && <IconUndo />}
                <Coin />
                {coins}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function IconMoon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <path d="M21 4a12 12 0 1 0 7 19A10 10 0 0 1 21 4z" fill="#FFC94D" stroke="#2B2340" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}
