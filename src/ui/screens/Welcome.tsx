import { navigate } from "../../app/router";
import { audio } from "../../app/services";
import { useApp } from "../../app/store";
import { useT } from "../../i18n";
import { IconParent, IconPlay } from "../icons";
import { PetSvg } from "../pet/PetSvg";

export function Welcome() {
  const t = useT();
  const { profiles, selectProfile } = useApp();

  if (profiles.length === 0) {
    return (
      <main className="screen screen-center bg-meadow">
        <div className="container narrow stack welcome-hero">
          <div className="hero-pets" aria-hidden>
            <PetSvg species="fox" color="#FF8A4C" className="hero-pet small" />
            <PetSvg species="bublin" color="#7CC8FF" stage={1} className="hero-pet" pose="cheer" />
            <PetSvg species="unicorn" color="#FFFFFF" className="hero-pet small" />
          </div>
          <h1 className="logo">Readigo</h1>
          <p className="subtitle center big">{t("app.tagline")}</p>
          <div className="card stack">
            <p>{t("welcome.firstRun")}</p>
            <button className="btn btn-primary btn-big btn-block" onClick={() => navigate("setup")} data-testid="start-setup">
              <IconPlay /> {t("welcome.start")}
            </button>
            <p className="hint">{t("welcome.localData")}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="screen bg-meadow">
      <div className="container stack">
        <div className="topbar">
          <h1 className="logo small">Readigo</h1>
          <span className="spacer" />
          <button className="btn btn-quiet" onClick={() => navigate("parent")}>
            <IconParent /> {t("welcome.parent")}
          </button>
        </div>
        <h2 className="title center">{t("welcome.title")}</h2>
        <div className="profile-grid">
          {profiles.map((p) => (
            <button
              key={p.id}
              className="profile-tile"
              data-testid={`profile-${p.nickname}`}
              onClick={async () => {
                audio.effect("pop");
                await selectProfile(p.id);
                navigate(p.pet ? "home" : "pet");
              }}
            >
              <span className="profile-pet" style={{ background: p.avatarColor }}>
                {p.pet ? (
                  <PetSvg species={p.pet.species} color={p.pet.color} stage={p.pet.stage} wearing={p.pet.wearing} />
                ) : (
                  <span className="profile-initial">{p.nickname.charAt(0).toUpperCase()}</span>
                )}
              </span>
              <span className="profile-name">{p.nickname}</span>
            </button>
          ))}
          <button className="profile-tile add" onClick={() => navigate("parent/new")}>
            <span className="profile-pet add-plus" aria-hidden>
              +
            </span>
            <span className="profile-name">{t("welcome.addProfile")}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
