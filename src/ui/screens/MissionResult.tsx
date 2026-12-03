import { navigate } from "../../app/router";
import { audio } from "../../app/services";
import { useActive } from "../../app/store";
import { missionFullCoins } from "../../domain/economy/rewards";
import { rewardConfigFor } from "../../domain/economy/types";
import { questTarget } from "../../domain/progress/daily";
import { getMethod } from "../../domain/methods";
import { summarize, type MissionRun } from "../../domain/mission/engine";
import type { MissionOutcome } from "../../domain/progress/progression";
import { nextNode } from "../../domain/progress/progression";
import { useT } from "../../i18n";
import { Confetti, Picture, Sticker } from "../common";
import { Coin, IconBook, IconHome, IconMap, IconStar } from "../icons";
import { PetSvg } from "../pet/PetSvg";
import { sessionLearningMs } from "../../app/useActiveTime";

export function MissionResult({ outcome, run, worldId }: { outcome: MissionOutcome | null; run: MissionRun; worldId: string; node: number }) {
  const t = useT();
  const profile = useActive();
  const pet = profile.pet!;
  const sum = summarize(run);
  const method = getMethod(profile.settings.methodId);
  const next = nextNode(profile, method);
  const breakMin = profile.settings.breakAfterMinutes;
  const suggestBreak = breakMin > 0 && sessionLearningMs(profile.id) >= breakMin * 60_000;

  if (!outcome) {
    return (
      <main className="screen screen-center bg-warm">
        <PetSvg species={pet.species} color={pet.color} pose="think" className="result-pet" />
      </main>
    );
  }
  const u = outcome.unlocks;
  const rewards = rewardConfigFor(profile.settings);
  // výprava právě splněna (tato mise byla poslední potřebná)
  const questJustDone = (outcome.profile.daily?.newDone ?? 0) === questTarget(outcome.profile.settings);
  const cap = rewards.dailyCap;
  const fullCoins = missionFullCoins(
    {
      worldIdx: method.worlds.findIndex((w) => w.id === worldId),
      isBig: run.plan.isBig,
      length: profile.settings.missionLength,
    },
    rewards,
  );

  return (
    <main className="screen bg-meadow result" data-testid="result">
      <Confetti />
      <div className="container narrow stack center-col">
        <h1 className="title center">{run.plan.isBig ? t("result.bigTitle") : t("result.title")}</h1>
        <div className="result-bye" data-testid="result-bye">
          {t("result.bye")}
        </div>
        <PetSvg
          species={pet.species}
          color={pet.color}
          stage={outcome.profile.pet?.stage ?? pet.stage}
          wearing={pet.wearing}
          abilities={outcome.profile.pet?.abilities ?? pet.abilities}
          pose="cheer"
          className="result-pet"
        />
        <div className="card stack result-card">
          {/* při plné pokladničce bez mincí nezobrazovat „+0“ – místo toho hvězdičky níže */}
          <div className="coin-gain" data-testid="coins-gained" hidden={outcome.reward.coins === 0 && outcome.reward.capped > 0}>
            <Coin /> <b>+{outcome.reward.coins}</b> <span>{t("result.coins")}</span>
          </div>
          {worldId !== "custom" && (
            <p className="hint reward-why" data-testid="reward-why">
              {outcome.replay ? t("result.whyReplay", { n: fullCoins }) : run.plan.isBig ? t("result.whyBig") : t("result.whyNormal")}
            </p>
          )}
          {outcome.reward.capped > 0 && (
            <div className="capped-note" data-testid="capped">
              <div className="star-gain">
                <IconStar /> <b>+{outcome.reward.xp}</b> <span>{t("result.stars")}</span>
              </div>
              <p>{t("result.capped")}</p>
            </div>
          )}
          {Number.isFinite(cap) && (
            <p className="hint today-coins">{t("result.today", { n: Math.min(outcome.profile.wallet.earnedToday, cap), cap })}</p>
          )}
          <p className="hint">{t("result.firstTry", { n: sum.firstTry, total: sum.total })}</p>
          {suggestBreak && <p className="break-note">{t("result.break")}</p>}
          {!outcome.replay && questJustDone && (
            <p className="quest-note" data-testid="quest-done">
              {t("result.questDone")}
            </p>
          )}

          {outcome.newStickers.length > 0 && (
            <div data-testid="new-stickers">
              <h3>{t("result.newStickers")}</h3>
              <div className="new-cards">
                {outcome.newStickers.map((id) => (
                  <Sticker key={id} id={id} />
                ))}
              </div>
            </div>
          )}
          {outcome.newCards.length > 0 && (
            <div>
              <h3>{t("result.newCards")}</h3>
              <div className="new-cards">
                {outcome.newCards.map((w) => (
                  <div key={w} className="mini-card">
                    <Picture id={w} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {u && (
            <div className="unlocks stack">
              {u.chapter && (
                <button className="btn btn-lav btn-block" onClick={() => navigate(`book/${u.chapter}`)}>
                  <IconBook /> {t("result.chapter")} · {t("result.readChapter")}
                </button>
              )}
              {u.petStage && (
                <p className="unlock">
                  <IconStar /> {t("result.unlock.petStage", { name: pet.name })}
                </p>
              )}
              {u.houseLevel && (
                <p className="unlock">
                  <IconStar /> {t("result.unlock.house")}
                </p>
              )}
              {u.garden && (
                <p className="unlock">
                  <IconStar /> {t("result.unlock.garden")}
                </p>
              )}
              {u.ability && (
                <p className="unlock">
                  <IconStar /> {t("result.unlock.ability", { name: pet.name })}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="result-actions">
          <button className="btn btn-sun btn-big" onClick={() => navigate("home")} data-testid="to-home">
            <IconHome /> {t("result.care")}
          </button>
          {next && (
            <button
              className="btn btn-primary btn-big"
              onClick={() => {
                audio.effect("pop");
                navigate(`mission/${method.worlds[next.worldIdx]!.id}/${next.nodeIndex}`);
              }}
              data-testid="next-mission"
            >
              <IconMap /> {t("result.nextMission")}
            </button>
          )}
          <button className="btn btn-quiet" onClick={() => navigate("")}>
            {t("result.finish")}
          </button>
        </div>
      </div>
    </main>
  );
}
