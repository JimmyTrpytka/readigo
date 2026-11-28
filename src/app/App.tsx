import { useEffect, useMemo, useState } from "react";
import { I18nContext, translate, type UiLang } from "../i18n";
import { Album, Book, ReadAloud, Trip } from "../ui/screens/Extras";
import { Home } from "../ui/screens/Home";
import { MapScreen } from "../ui/screens/MapScreen";
import { MissionScreen } from "../ui/screens/MissionScreen";
import { Parent } from "../ui/screens/Parent";
import { ParentGate } from "../ui/screens/ParentGate";
import { PetChoose } from "../ui/screens/PetChoose";
import { Setup } from "../ui/screens/Setup";
import { Shop } from "../ui/screens/Shop";
import { Welcome } from "../ui/screens/Welcome";
import { PetSvg } from "../ui/pet/PetSvg";
import { getMethod } from "../domain/methods";
import { bonusNodeState, bonusWorld, isNodeUnlocked } from "../domain/progress/progression";
import { useRoute } from "./router";
import { AppProvider, useApp } from "./store";

function Routes() {
  const route = useRoute();
  const { ready, active, profiles } = useApp();
  const [parentOk, setParentOk] = useState(false);

  useEffect(() => {
    const lock = () => setParentOk(false);
    window.addEventListener("readigo:lock-parent", lock);
    return () => window.removeEventListener("readigo:lock-parent", lock);
  }, []);
  // rodičovská brána se zamkne vždy, když rodičovskou část opustíte
  const [head, a, b] = route;
  const [prevHead, setPrevHead] = useState(head);
  if (prevHead !== head) {
    setPrevHead(head);
    if (head !== "parent" && head !== "setup") setParentOk(false);
  }

  if (!ready) {
    return (
      <main className="screen screen-center bg-meadow" aria-busy="true">
        <PetSvg species="bublin" color="#7CC8FF" className="loading-pet" />
      </main>
    );
  }

  // ---------- rodičovská část ----------
  if (head === "parent") {
    if (!parentOk) return <ParentGate onPass={() => setParentOk(true)} backTo={active?.pet ? "home" : ""} />;
    if (a === "new") return <Setup backTo="parent" />;
    return <Parent />;
  }
  if (head === "setup") {
    // první profil zakládá rodič bez PINu; další už za bránou
    if (profiles.length > 0 && !parentOk) return <ParentGate onPass={() => setParentOk(true)} />;
    return <Setup backTo={a === "parent" ? "parent" : ""} />;
  }

  // ---------- dětská část ----------
  if (!active) return <Welcome />;
  if (!active.pet || head === "pet") return <PetChoose />;

  switch (head) {
    case "home":
      return <Home />;
    case "map":
      return <MapScreen />;
    case "mission": {
      // přímý odkaz na zamčený uzel → zpět na mapu
      const method = getMethod(active.settings.methodId);
      const wi = method.worlds.findIndex((w) => w.id === a);
      const bonus = a ? bonusWorld(method, a) : null;
      const allowed =
        a === "custom" ||
        (bonus ? bonusNodeState(active, method, bonus, Number(b ?? 0)) !== "locked" : wi >= 0 && isNodeUnlocked(active, method, wi, Number(b ?? 0)));
      if (!allowed) return <MapScreen />;
      return <MissionScreen key={`${a}/${b}`} worldId={a ?? "letters"} node={Number(b ?? 0)} />;
    }
    case "shop":
      return <Shop />;
    case "album":
      return <Album />;
    case "book":
      return <Book chapter={a ? Number(a) : undefined} />;
    case "read":
      return <ReadAloud />;
    case "trip":
      return <Trip />;
    default:
      return head ? <Home /> : <Welcome />;
  }
}

export function App() {
  const [lang] = useState<UiLang>("cs");
  const value = useMemo(() => ({ lang, t: (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(lang, k, v) }), [lang]);
  return (
    <I18nContext.Provider value={value}>
      <AppProvider>
        <Routes />
      </AppProvider>
    </I18nContext.Provider>
  );
}
