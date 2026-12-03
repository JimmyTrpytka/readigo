import { useState } from "react";
import { navigate } from "../../app/router";
import { audio } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { useActiveTime } from "../../app/useActiveTime";
import { SHOP_ITEMS } from "../../content/shop-items";
import type { HouseSlot } from "../../domain/economy/types";
import { petMood } from "../../domain/pet/care";
import { dailyToday, questTarget } from "../../domain/progress/daily";
import { useT, type UiKey } from "../../i18n";
import { otherPets } from "../../domain/pet/collection";
import { CoinPill, Feedback, ItemPicture, Modal } from "../common";
import { IconBook, IconCards, IconHeart, IconMap, IconParent, IconShop } from "../icons";
import { type PetPose, PetSvg } from "../pet/PetSvg";

const ROOM_SLOTS: { id: string; type: HouseSlot }[] = [
  { id: "wall1", type: "wall" },
  { id: "wall2", type: "wall" },
  { id: "floor1", type: "floor" },
  { id: "floor2", type: "floor" },
  { id: "rug", type: "rug" },
];
const GARDEN_SLOTS: { id: string; type: HouseSlot }[] = [
  { id: "garden1", type: "garden" },
  { id: "garden2", type: "garden" },
  { id: "garden3", type: "garden" },
];

type Tray = "feed" | "play" | "wear";

export function Home() {
  const t = useT();
  const profile = useActive();
  const { care, updateActive, selectProfile, switchPet } = useApp();
  const [swapMsg, setSwapMsg] = useState<string | null>(null);
  useActiveTime(profile.id, "play");
  const pet = profile.pet!;
  const [pose, setPose] = useState<PetPose>("idle");
  const [poseKey, setPoseKey] = useState(0);
  const [tray, setTray] = useState<Tray>("feed");
  const [view, setView] = useState<"room" | "garden">("room");
  const [slotPick, setSlotPick] = useState<{ id: string; type: HouseSlot } | null>(null);
  const [floating, setFloating] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const questNow = { n: Math.min(questTarget(profile.settings), dailyToday(profile, now).newDone), total: questTarget(profile.settings) };
  const questDoneNow = questNow.n >= questNow.total;

  const react = (p: PetPose, ms = 1600) => {
    setPose(p);
    setPoseKey((k) => k + 1);
    window.setTimeout(() => setPose("idle"), ms);
  };

  const doCare = async (action: Parameters<typeof care>[0], p: PetPose, item?: string) => {
    const r = await care(action);
    if (r) {
      audio.effect(p === "eat" ? "pop" : "correct");
      react(p);
      if (item) {
        setFloating(item);
        window.setTimeout(() => setFloating(null), 900);
      }
    }
  };

  const food = SHOP_ITEMS.filter((i) => i.category === "food" && (profile.inventory.consumables[i.id] ?? 0) > 0);
  const toys = SHOP_ITEMS.filter((i) => i.category === "toys" && profile.inventory.owned.includes(i.id));
  const clothes = SHOP_ITEMS.filter((i) => i.category === "clothes" && profile.inventory.owned.includes(i.id));
  const slots = view === "room" ? ROOM_SLOTS : GARDEN_SLOTS;
  const mood = petMood(pet);

  return (
    <main className={`screen home house-${profile.house.level} view-${view}`}>
      <div className="container stack home-wrap">
        <div className="topbar">
          <button
            className="btn btn-quiet"
            onClick={async () => {
              await selectProfile(null);
              navigate("");
            }}
            aria-label={t("home.switchProfile")}
          >
            <span className="avatar-dot" style={{ background: profile.avatarColor }} aria-hidden>
              {profile.nickname.charAt(0).toUpperCase()}
            </span>
            <span className="hide-sm">{profile.nickname}</span>
          </button>
          <span className="spacer" />
          <CoinPill coins={profile.wallet.coins} />
          <button className="btn btn-icon btn-quiet" onClick={() => navigate("parent")} aria-label={t("welcome.parent")}>
            <IconParent />
          </button>
        </div>

        {profile.house.gardenUnlocked && (
          <div className="tabs center" role="tablist">
            <button role="tab" className="tab" aria-selected={view === "room"} onClick={() => setView("room")}>
              {t("home.room")}
            </button>
            <button role="tab" className="tab" aria-selected={view === "garden"} onClick={() => setView("garden")}>
              {t("home.garden")}
            </button>
          </div>
        )}

        <section className="room" aria-label={t(view === "room" ? "home.room" : "home.garden")}>
          <div className="room-window" aria-hidden />
          {slots.map((s) => {
            const itemId = profile.house.placed[s.id];
            return (
              <button
                key={s.id}
                className={`slot slot-${s.id} ${itemId ? "filled" : ""}`}
                aria-label={itemId ? t(`item.${itemId}` as UiKey) : t("home.slotEmpty")}
                onClick={() => setSlotPick(s)}
              >
                {itemId ? <ItemPicture id={itemId} /> : <span className="slot-plus">+</span>}
              </button>
            );
          })}
          <button
            className="pet-hit"
            aria-label={t("home.petTap")}
            onClick={() => doCare({ kind: "pet" }, "giggle")}
            data-testid="pet"
          >
            <PetSvg
              species={pet.species}
              color={pet.color}
              stage={pet.stage}
              pose={pose}
              poseKey={poseKey}
              wearing={pet.wearing}
              abilities={pet.abilities}
              title={pet.name}
            />
            {floating && (
              <span className="floating-item" aria-hidden>
                <ItemPicture id={floating} />
              </span>
            )}
          </button>
          {view === "room" &&
            otherPets(profile).map((friend, i) => (
              <button
                key={`${friend.species}-${i}`}
                className={`pet-friend friend-${i}`}
                aria-label={t("home.friendTap", { name: friend.name })}
                data-testid={`friend-${friend.species}`}
                onClick={async () => {
                  await switchPet(i);
                  audio.effect("pop");
                  react("cheer");
                  setSwapMsg(t("home.friendSwapped", { name: friend.name }));
                  window.setTimeout(() => setSwapMsg(null), 2200);
                }}
              >
                <PetSvg
                  species={friend.species}
                  color={friend.color}
                  stage={friend.stage}
                  wearing={friend.wearing}
                  title={friend.name}
                />
                <span className="friend-name">{friend.name}</span>
              </button>
            ))}
          <div className="pet-nameplate">
            <IconHeart className="heart" /> {t(`pet.mood.${mood}` as UiKey, { name: pet.name })}
          </div>
        </section>

        <section className="care card">
          <div className="tabs" role="tablist">
            {(["feed", "play", "wear"] as Tray[]).map((tr) => (
              <button key={tr} role="tab" className="tab" aria-selected={tray === tr} onClick={() => setTray(tr)}>
                {t(tr === "feed" ? "home.feed" : tr === "play" ? "home.play" : "home.wardrobe")}
              </button>
            ))}
          </div>
          <div className="tray">
            {tray === "feed" &&
              (food.length ? (
                food.map((i) => (
                  <button
                    key={i.id}
                    className="tray-item"
                    onClick={() => doCare({ kind: "feed", itemId: i.id }, "eat", i.id)}
                    data-testid={`feed-${i.id}`}
                  >
                    <ItemPicture id={i.id} />
                    <span>{t(i.nameKey as UiKey)}</span>
                    <b className="badge">{profile.inventory.consumables[i.id]}×</b>
                  </button>
                ))
              ) : (
                <EmptyTray text={t("home.noFood")} />
              ))}
            {tray === "play" &&
              (toys.length ? (
                toys.map((i) => (
                  <button key={i.id} className="tray-item" onClick={() => doCare({ kind: "play", itemId: i.id }, "play", i.id)}>
                    <ItemPicture id={i.id} />
                    <span>{t(i.nameKey as UiKey)}</span>
                  </button>
                ))
              ) : (
                <EmptyTray text={t("home.noToys")} />
              ))}
            {tray === "wear" &&
              (clothes.length ? (
                clothes.map((i) => {
                  const on = pet.wearing[i.wear!] === i.id;
                  return (
                    <button
                      key={i.id}
                      className="tray-item"
                      aria-pressed={on}
                      onClick={() => doCare({ kind: "wear", slot: i.wear!, itemId: on ? null : i.id }, "wear")}
                    >
                      <ItemPicture id={i.id} />
                      <span>{t(i.nameKey as UiKey)}</span>
                    </button>
                  );
                })
              ) : (
                <EmptyTray text={t("home.noToys")} />
              ))}
          </div>
        </section>

        <nav className="home-nav">
          <button className="btn btn-primary btn-big adventure" onClick={() => navigate("map")} data-testid="go-map">
            <IconMap /> {t("home.adventure")}
            <span className="quest-pill" data-testid="home-quest">
              {questDoneNow ? t("home.questDone") : t("home.quest", { n: questNow.n, total: questNow.total })}
            </span>
          </button>
          <div className="home-links">
            <button className="btn btn-sun" onClick={() => navigate("shop")} data-testid="go-shop">
              <IconShop /> {t("home.shop")}
            </button>
            <button className="btn" onClick={() => navigate("album")}>
              <IconCards /> {t("home.album")}
            </button>
            <button className="btn" onClick={() => navigate("book")}>
              <IconBook /> {t("home.book")}
            </button>
            <button className="btn" onClick={() => navigate("read")}>
              <IconParent /> {t("home.readAloud")}
            </button>
            <button className="btn" onClick={() => navigate("trip")}>
              <ItemPicture id="kite" className="btn-art" /> {t("home.trip")}
            </button>
          </div>
        </nav>
      </div>

      {swapMsg && <Feedback kind="ok">{swapMsg}</Feedback>}
      {slotPick && (
        <SlotPicker
          slot={slotPick}
          owned={profile.inventory.owned}
          placed={profile.house.placed}
          onClose={() => setSlotPick(null)}
          onPick={async (itemId) => {
            await updateActive((p) => {
              const placed = { ...p.house.placed };
              // předmět může být jen na jednom místě
              for (const [k, v] of Object.entries(placed)) if (v === itemId) delete placed[k];
              if (itemId) placed[slotPick.id] = itemId;
              else delete placed[slotPick.id];
              return { ...p, house: { ...p.house, placed }, updatedAt: Date.now() };
            });
            audio.effect("pop");
            setSlotPick(null);
          }}
        />
      )}
    </main>
  );
}

function EmptyTray({ text }: { text: string }) {
  const t = useT();
  return (
    <div className="tray-empty">
      <p>{text}</p>
      <button className="btn btn-sun" onClick={() => navigate("shop")}>
        <IconShop /> {t("home.shop")}
      </button>
    </div>
  );
}

function SlotPicker({
  slot,
  owned,
  placed,
  onClose,
  onPick,
}: {
  slot: { id: string; type: HouseSlot };
  owned: string[];
  placed: Record<string, string>;
  onClose: () => void;
  onPick: (itemId: string | null) => void;
}) {
  const t = useT();
  const items = SHOP_ITEMS.filter((i) => i.slot === slot.type && owned.includes(i.id));
  return (
    <Modal onClose={onClose} label={t("home.chooseItem")}>
      <h2>{t("home.chooseItem")}</h2>
      {items.length === 0 ? (
        <EmptyTray text={t(`shop.cat.${slot.type === "wall" ? "decor" : slot.type === "garden" ? "garden" : "furniture"}` as UiKey)} />
      ) : (
        <div className="tray">
          {items.map((i) => (
            <button key={i.id} className="tray-item" aria-pressed={placed[slot.id] === i.id} onClick={() => onPick(i.id)}>
              <ItemPicture id={i.id} />
              <span>{t(i.nameKey as UiKey)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="row" style={{ marginTop: 16 }}>
        {placed[slot.id] && (
          <button className="btn btn-quiet" onClick={() => onPick(null)}>
            {t("home.removeItem")}
          </button>
        )}
        <span className="grow" />
        <button className="btn" onClick={onClose}>
          {t("common.close")}
        </button>
      </div>
    </Modal>
  );
}
