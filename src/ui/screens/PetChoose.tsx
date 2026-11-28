import { useState } from "react";
import { navigate } from "../../app/router";
import { audio } from "../../app/services";
import { useApp } from "../../app/store";
import { PET_COLORS, PET_SPECIES } from "../../domain/profile/factory";
import type { PetSpecies } from "../../domain/profile/types";
import { useT, type UiKey } from "../../i18n";
import { PetSvg } from "../pet/PetSvg";

export function PetChoose() {
  const t = useT();
  const { adoptPet } = useApp();
  const [species, setSpecies] = useState<PetSpecies>("dog");
  const [color, setColor] = useState(PET_COLORS.dog[0]!);
  const [name, setName] = useState(t("pet.suggested.dog"));
  const [nameTouched, setNameTouched] = useState(false);

  const choose = (s: PetSpecies) => {
    audio.effect("pop");
    setSpecies(s);
    setColor(PET_COLORS[s][0]!);
    if (!nameTouched) setName(t(`pet.suggested.${s}` as UiKey));
  };

  return (
    <main className="screen bg-meadow">
      <div className="container stack">
        <div>
          <h1 className="title center">{t("pet.choose")}</h1>
          <p className="subtitle center">{t("pet.chooseHint")}</p>
        </div>
        <div className="pet-choose">
          <div className="pet-stage card">
            <PetSvg species={species} color={color} pose="cheer" poseKey={PET_SPECIES.indexOf(species)} title={name} />
          </div>
          <div className="stack">
            <div className="species-grid" role="radiogroup" aria-label={t("pet.choose")}>
              {PET_SPECIES.map((s) => (
                <button
                  key={s}
                  role="radio"
                  aria-checked={species === s}
                  className="species-tile"
                  onClick={() => choose(s)}
                  data-testid={`species-${s}`}
                >
                  <PetSvg species={s} color={PET_COLORS[s][0]!} />
                  <span>{t(`pet.species.${s}` as UiKey)}</span>
                </button>
              ))}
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
              <input
                className="input"
                value={name}
                maxLength={16}
                onChange={(e) => {
                  setNameTouched(true);
                  setName(e.target.value);
                }}
                data-testid="pet-name"
              />
            </label>
            <button
              className="btn btn-primary btn-big"
              disabled={!name.trim()}
              data-testid="pet-confirm"
              onClick={async () => {
                audio.effect("fanfare");
                await adoptPet(species, name, color);
                navigate("home");
              }}
            >
              {t("pet.confirm")}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
