import { useState } from "react";
import { audio } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { useActiveTime } from "../../app/useActiveTime";
import { SHOP_ITEMS } from "../../content/shop-items";
import { type ShopCategory, type ShopItem, WEAR_SLOTS } from "../../domain/economy/types";
import { useT, type UiKey } from "../../i18n";
import { MAX_PETS, ownedSpecies, PET_PRICES } from "../../domain/pet/collection";
import { PET_COLORS, PET_SPECIES } from "../../domain/profile/factory";
import type { PetSpecies } from "../../domain/profile/types";
import { BackButton, CoinPill, Feedback, ItemPicture, Modal } from "../common";
import { PetSvg } from "../pet/PetSvg";
import { Coin, IconCheck, IconLock } from "../icons";

type Tab = ShopCategory | "pets";
const CATS: Tab[] = ["food", "toys", "clothes", "pets", "decor", "furniture", "garden"];
/** Obrázek u záložky, aby se v obchodě vyznaly i děti, které ještě nečtou. */
const TAB_ICON: Record<Tab, string> = {
  food: "apple",
  toys: "ball",
  clothes: "crown",
  pets: "bow",
  decor: "painting",
  furniture: "armchair",
  garden: "flowers",
};
const WEAR_ICON: Record<string, string> = { head: "cap", face: "glasses", neck: "scarf", body: "tshirt", back: "backpack" };

export function Shop() {
  const t = useT();
  const profile = useActive();
  const { buy } = useApp();
  useActiveTime(profile.id, "play");
  const [cat, setCat] = useState<Tab>("food");
  const [adopt, setAdopt] = useState<PetSpecies | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const flash = (m: { kind: "ok" | "info"; text: string }) => {
    setMsg(m);
    window.setTimeout(() => setMsg(null), 2000);
  };

  const renderItem = (item: ShopItem) => {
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
        <div className="tabs shop-tabs" role="tablist">
          {CATS.map((c) => (
            <button key={c} role="tab" className="tab shop-tab" aria-selected={cat === c} onClick={() => setCat(c)} data-testid={`cat-${c}`}>
              {c === "pets" && profile.pet ? (
                <PetSvg species={profile.pet.species} color={profile.pet.color} className="tab-icon" />
              ) : (
                <ItemPicture id={TAB_ICON[c]} className="tab-icon" />
              )}
              <span>{t(`shop.cat.${c}` as UiKey)}</span>
            </button>
          ))}
        </div>
        {cat === "garden" && !profile.house.gardenUnlocked && <p className="hint">{t("home.gardenLocked")}</p>}
        {cat === "pets" && (
          <PetShelf
            onPick={(s) => {
              const short = PET_PRICES[s] - profile.wallet.coins;
              if (short > 0) {
                audio.effect("retry");
                flash({ kind: "info", text: t("shop.notEnough", { n: short }) });
              } else setAdopt(s);
            }}
          />
        )}
        {cat === "clothes" ? (
          WEAR_SLOTS.map((slot) => (
            <section key={slot} className="shop-group">
              <h2 className="shop-group-title">
                <ItemPicture id={WEAR_ICON[slot]!} className="group-icon" />
                {t(`wear.${slot}` as UiKey)}
              </h2>
              <div className="shop-grid">{SHOP_ITEMS.filter((i) => i.category === "clothes" && i.wear === slot).map(renderItem)}</div>
            </section>
          ))
        ) : (
          <div className="shop-grid">{SHOP_ITEMS.filter((i) => i.category === cat).map(renderItem)}</div>
        )}
      </div>
      {msg && <Feedback kind={msg.kind}>{msg.text}</Feedback>}
      {adopt && (
        <AdoptDialog
          species={adopt}
          onClose={() => setAdopt(null)}
          onDone={(name) => {
            setAdopt(null);
            audio.effect("fanfare");
            flash({ kind: "ok", text: t("shop.petBought", { name }) });
          }}
        />
      )}
    </main>
  );
}

/** Zvířátka, která si dítě může koupit (každý druh jednou). */
function PetShelf({ onPick }: { onPick: (s: PetSpecies) => void }) {
  const t = useT();
  const profile = useActive();
  const owned = ownedSpecies(profile);
  const full = owned.length >= MAX_PETS;
  return (
    <>
      <p className="hint">{full ? t("shop.petsAll") : t("shop.petsHint")}</p>
      <div className="shop-grid">
        {PET_SPECIES.map((s) => {
          const has = owned.includes(s);
          const short = PET_PRICES[s] - profile.wallet.coins;
          return (
            <div key={s} className={`shop-item card ${has ? "owned" : ""}`} data-testid={`pet-item-${s}`}>
              <PetSvg species={s} color={PET_COLORS[s][0]!} className="shop-pic" />
              <h3>{t(`pet.species.${s}` as UiKey)}</h3>
              {has ? (
                <span className="owned-tag">
                  <IconCheck /> {t("shop.petOwned")}
                </span>
              ) : (
                <button
                  className={`btn ${short > 0 ? "btn-quiet" : "btn-sun"} price-btn`}
                  aria-label={`${t("shop.buy")}: ${t(`pet.species.${s}` as UiKey)}, ${t("common.coins", { n: PET_PRICES[s] })}`}
                  onClick={() => onPick(s)}
                >
                  {short > 0 && <IconLock />}
                  <Coin /> {PET_PRICES[s]}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

function AdoptDialog({ species, onClose, onDone }: { species: PetSpecies; onClose: () => void; onDone: (name: string) => void }) {
  const t = useT();
  const { buyPet } = useApp();
  const [color, setColor] = useState(PET_COLORS[species][0]!);
  const [name, setName] = useState(t(`pet.suggested.${species}` as UiKey));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Modal onClose={onClose} label={t("shop.adoptTitle")}>
      <div className="stack adopt">
        <h2>{t("shop.adoptTitle")}</h2>
        <div className="adopt-pet">
          <PetSvg species={species} color={color} pose="cheer" title={name} />
        </div>
        <div className="field">
          <span>{t("pet.color")}</span>
          <div className="row" role="radiogroup" aria-label={t("pet.color")}>
            {PET_COLORS[species].map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={color === c}
                aria-label={c}
                className="swatch"
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        </div>
        <label className="field">
          <span>{t("pet.name")}</span>
          <input className="input" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} data-testid="adopt-name" />
        </label>
        {error && <p className="warn">{error}</p>}
        <div className="confirm-actions">
          <button className="btn btn-big" onClick={onClose}>
            {t("common.cancel")}
          </button>
          <button
            className="btn btn-primary btn-big"
            disabled={!name.trim() || busy}
            data-testid="adopt-confirm"
            onClick={async () => {
              setBusy(true);
              const err = await buyPet(species, name, color);
              setBusy(false);
              if (!err) onDone(name.trim());
              else setError(err === "insufficient_funds" ? t("shop.notEnough", { n: PET_PRICES[species] }) : t("shop.petOwned"));
            }}
          >
            <Coin /> {t("shop.adoptConfirm", { n: PET_PRICES[species] })}
          </button>
        </div>
      </div>
    </Modal>
  );
}
