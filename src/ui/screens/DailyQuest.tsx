import { useState } from "react";
import { audio } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { SHOP_ITEMS } from "../../content/shop-items";
import {
  canOpenChest,
  claimWeekBonus,
  dailyToday,
  type Gift,
  openChest,
  questTarget,
  WEEK_BONUS_DAYS,
  weekBonusAvailable,
  weekDays,
} from "../../domain/progress/daily";
import { useT, type UiKey } from "../../i18n";
import { ItemPicture, Modal } from "../common";
import { IconStar } from "../icons";

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** Panel „Dnešní výprava“: pár nových misí denně, truhla a razítka v týdnu. */
export function DailyQuest() {
  const t = useT();
  const profile = useActive();
  const { updateActive } = useApp();
  const [gift, setGift] = useState<{ title: string; gift: Gift } | null>(null);
  // čas otevření mapy (render musí být čistý)
  const [now] = useState(() => Date.now());
  const target = questTarget(profile.settings);
  const done = Math.min(target, dailyToday(profile, now).newDone);
  const chest = canOpenChest(profile, now);
  const week = weekDays(now);
  const stamps = new Set(profile.stampDays ?? []);
  const today = week.indexOf(dailyToday(profile, now).day);
  const weekBonus = weekBonusAvailable(profile, now);

  const claim = async (kind: "day" | "week") => {
    let result: { gift: Gift } | null = null;
    await updateActive((p) => {
      const r = kind === "day" ? openChest(p, Date.now(), SHOP_ITEMS, Math.random) : claimWeekBonus(p, Date.now(), SHOP_ITEMS, Math.random);
      result = r;
      return r?.profile ?? null;
    });
    if (result) {
      audio.effect("fanfare");
      setGift({ title: t(kind === "day" ? "daily.chestTitle" : "daily.weekTitle"), gift: (result as { gift: Gift }).gift });
    }
  };

  return (
    <section className="card daily" aria-label={t("daily.title")} data-testid="daily">
      <div className="daily-row">
        <div className="daily-main">
          <h2>{t("daily.title")}</h2>
          <p className="daily-sub">
            {done >= target ? t("daily.done") : t("daily.progress", { n: done, total: target })}
          </p>
          <div className="daily-stars" aria-hidden>
            {Array.from({ length: target }, (_, i) => (
              <IconStar key={i} className={i < done ? "on" : ""} />
            ))}
          </div>
        </div>
        <button
          className={`chest ${chest ? "ready" : ""} ${dailyToday(profile, now).chestOpened ? "opened" : ""}`}
          disabled={!chest}
          onClick={() => void claim("day")}
          aria-label={t(chest ? "daily.chestOpen" : "daily.chestLocked")}
          data-testid="daily-chest"
        >
          <ChestSvg open={dailyToday(profile, now).chestOpened} />
        </button>
      </div>
      <div className="week" aria-label={t("daily.week", { n: WEEK_BONUS_DAYS })}>
        {week.map((d, i) => (
          <span key={d} className={`week-day ${stamps.has(d) ? "stamped" : ""} ${i === today ? "today" : ""}`}>
            <small>{t(`daily.day.${DAY_KEYS[i]}` as UiKey)}</small>
            <i aria-hidden>{stamps.has(d) ? <IconStar /> : null}</i>
          </span>
        ))}
        {weekBonus && (
          <button className="btn btn-sun week-bonus" onClick={() => void claim("week")} data-testid="week-bonus">
            {t("daily.weekClaim")}
          </button>
        )}
      </div>
      <p className="daily-hint">{t("daily.weekHint", { n: WEEK_BONUS_DAYS })}</p>

      {gift && (
        <Modal onClose={() => setGift(null)} label={gift.title}>
          <div className="stack center-col gift">
            <h2>{gift.title}</h2>
            <div className="gift-items">
              {gift.gift.items.map((it) => (
                <div key={it.id} className="gift-item">
                  <ItemPicture id={it.id} />
                  <span>
                    {t(`item.${it.id}` as UiKey)}
                    {it.count > 1 ? ` ${it.count}×` : ""}
                  </span>
                </div>
              ))}
            </div>
            <button className="btn btn-primary btn-big" onClick={() => setGift(null)} data-testid="gift-ok">
              {t("daily.giftOk")}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

function ChestSvg({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 120 100" aria-hidden>
      <ellipse cx="60" cy="92" rx="44" ry="6" fill="rgba(43,35,64,0.14)" />
      <rect x="16" y="44" width="88" height="44" rx="8" fill="#C98B5A" stroke="#2B2340" strokeWidth="4" />
      <rect x="16" y="60" width="88" height="8" fill="#FFC94D" stroke="#2B2340" strokeWidth="3" />
      {open ? (
        <>
          <path d="M20 44 L28 14 L100 14 L104 44 Z" fill="#E0A56E" stroke="#2B2340" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="44" cy="36" r="6" fill="#FFC94D" />
          <circle cx="62" cy="32" r="7" fill="#FFC94D" />
          <circle cx="80" cy="37" r="6" fill="#FFC94D" />
        </>
      ) : (
        <path d="M16 46 Q16 18 60 18 Q104 18 104 46 Z" fill="#E0A56E" stroke="#2B2340" strokeWidth="4" strokeLinejoin="round" />
      )}
      <rect x="52" y="52" width="16" height="18" rx="4" fill="#FFC94D" stroke="#2B2340" strokeWidth="3" />
    </svg>
  );
}
