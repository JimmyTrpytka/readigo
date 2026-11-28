import { useState } from "react";
import { audio } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { useActiveTime } from "../../app/useActiveTime";
import { SHOP_ITEMS } from "../../content/shop-items";
import type { ShopCategory } from "../../domain/economy/types";
import { useT, type UiKey } from "../../i18n";
import { BackButton, CoinPill, Feedback, ItemPicture } from "../common";
import { Coin, IconCheck, IconLock } from "../icons";

const CATS: ShopCategory[] = ["food", "toys", "decor", "furniture", "garden", "clothes"];

export function Shop() {
  const t = useT();
  const profile = useActive();
  const { buy } = useApp();
  useActiveTime(profile.id, "play");
  const [cat, setCat] = useState<ShopCategory>("food");
  const [msg, setMsg] = useState<{ kind: "ok" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const flash = (m: { kind: "ok" | "info"; text: string }) => {
    setMsg(m);
    window.setTimeout(() => setMsg(null), 2000);
  };

  return (
    <main className="screen bg-warm shop">
      <div className="container stack">
        <div className="topbar">
          <BackButton to="home" />
          <h1 className="title">{t("shop.title")}</h1>
          <span className="spacer" />
          <CoinPill coins={profile.wallet.coins} />
        </div>
        <div className="tabs" role="tablist">
          {CATS.map((c) => (
            <button key={c} role="tab" className="tab" aria-selected={cat === c} onClick={() => setCat(c)} data-testid={`cat-${c}`}>
              {t(`shop.cat.${c}` as UiKey)}
            </button>
          ))}
        </div>
        {cat === "garden" && !profile.house.gardenUnlocked && <p className="hint">{t("home.gardenLocked")}</p>}
        <div className="shop-grid">
          {SHOP_ITEMS.filter((i) => i.category === cat).map((item) => {
            const owned = item.category !== "food" && profile.inventory.owned.includes(item.id);
            const count = profile.inventory.consumables[item.id] ?? 0;
            const short = item.price - profile.wallet.coins;
            return (
              <div key={item.id} className={`shop-item card ${owned ? "owned" : ""}`} data-testid={`item-${item.id}`}>
                <ItemPicture id={item.id} className="shop-pic" />
                <h3>{t(item.nameKey as UiKey)}</h3>
                {item.category === "food" && count > 0 && <span className="badge">{t("shop.count", { n: count })}</span>}
                {owned ? (
                  <span className="owned-tag">
                    <IconCheck /> {t("shop.owned")}
                  </span>
                ) : (
                  <button
                    className={`btn ${short > 0 ? "btn-quiet" : "btn-sun"} price-btn`}
                    disabled={busy}
                    aria-label={`${t("shop.buy")}: ${t(item.nameKey as UiKey)}, ${t("common.coins", { n: item.price })}`}
                    onClick={async () => {
                      if (short > 0) {
                        audio.effect("retry");
                        flash({ kind: "info", text: t("shop.notEnough", { n: short }) });
                        return;
                      }
                      setBusy(true);
                      const err = await buy(item.id);
                      setBusy(false);
                      if (!err) {
                        audio.effect("coin");
                        flash({ kind: "ok", text: t("shop.bought") });
                      } else if (err === "insufficient_funds") flash({ kind: "info", text: t("shop.notEnough", { n: short }) });
                      else if (err === "locked") flash({ kind: "info", text: t("shop.locked") });
                    }}
                  >
                    {short > 0 && <IconLock />}
                    <Coin /> {item.price}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {msg && <Feedback kind={msg.kind}>{msg.text}</Feedback>}
    </main>
  );
}
