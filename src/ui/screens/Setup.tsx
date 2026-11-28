import { useState } from "react";
import { navigate } from "../../app/router";
import { useApp } from "../../app/store";
import { INTEREST_TOPICS, type Level, type Topic } from "../../domain/content/types";
import { METHODS } from "../../domain/methods";
import type { MethodId } from "../../domain/methods/types";
import type { AgeGroup, FontChoice } from "../../domain/profile/types";
import { useT, type UiKey } from "../../i18n";
import { BackButton } from "../common";

export const AGE_GROUPS: AgeGroup[] = ["unspecified", "4-5", "6", "7-8"];
export const LEVELS: Level[] = [1, 2, 3, 4];
export const FONTS: FontChoice[] = ["print", "print-upper", "print-lower", "school-cursive"];
/** Psací písmo: chybí ověřený, licenčně použitelný font → funkce je označená jako nedostupná. */
export const CURSIVE_AVAILABLE = false;

export function MethodPicker({ value, onChange }: { value: MethodId; onChange: (m: MethodId) => void }) {
  const t = useT();
  return (
    <div className="choices" role="radiogroup">
      {Object.values(METHODS).map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          className="choice choice-col"
          aria-checked={value === m.id}
          onClick={() => onChange(m.id)}
        >
          <span>{t(m.nameKey as UiKey)}</span>
          <small>{t(m.descriptionKey as UiKey)}</small>
        </button>
      ))}
    </div>
  );
}

export function InterestPicker({ value, onChange }: { value: Topic[]; onChange: (v: Topic[]) => void }) {
  const t = useT();
  return (
    <div className="choices">
      {INTEREST_TOPICS.map((tp) => (
        <button
          key={tp}
          type="button"
          className="choice"
          aria-pressed={value.includes(tp)}
          onClick={() => onChange(value.includes(tp) ? value.filter((x) => x !== tp) : [...value, tp])}
        >
          {t(`topic.${tp}` as UiKey)}
        </button>
      ))}
    </div>
  );
}

export function FontPicker({ value, onChange }: { value: FontChoice; onChange: (f: FontChoice) => void }) {
  const t = useT();
  return (
    <>
      <div className="choices" role="radiogroup">
        {FONTS.map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            className="choice"
            aria-checked={value === f}
            disabled={f === "school-cursive" && !CURSIVE_AVAILABLE}
            onClick={() => onChange(f)}
          >
            {t(`setup.font.${f}` as UiKey)}
          </button>
        ))}
      </div>
      {!CURSIVE_AVAILABLE && <small className="hint">{t("setup.fontCursiveNote")}</small>}
    </>
  );
}

export function Setup({ backTo = "" }: { backTo?: string }) {
  const t = useT();
  const { createProfile } = useApp();
  const [step, setStep] = useState(1);
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState<AgeGroup>("unspecified");
  const [method, setMethod] = useState<MethodId>("analytic-synthetic");
  const [level, setLevel] = useState<Level>(3);
  const [font, setFont] = useState<FontChoice>("print");
  const [interests, setInterests] = useState<Topic[]>([]);
  const [busy, setBusy] = useState(false);
  const total = 3;

  const finish = async () => {
    setBusy(true);
    await createProfile({ nickname, ageGroup: age, methodId: method, startLevel: level, font, interests });
    navigate("pet");
  };

  return (
    <main className="screen bg-parent parent-ui">
      <div className="container narrow stack">
        <div className="topbar">
          {step === 1 ? (
            <BackButton to={backTo} />
          ) : (
            <button className="btn btn-icon btn-quiet" onClick={() => setStep(step - 1)} aria-label={t("common.back")}>
              ‹
            </button>
          )}
          <div>
            <h1 className="title">{t("setup.title")}</h1>
            <p className="subtitle">
              {t("setup.forParent")} · {t("setup.step", { n: step, total })}
            </p>
          </div>
        </div>

        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (step < total) setStep(step + 1);
            else void finish();
          }}
        >
          {step === 1 && (
            <>
              <label className="field">
                <span>{t("setup.nickname")}</span>
                <input
                  className="input"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={24}
                  autoFocus
                  required
                  name="nickname"
                  autoComplete="off"
                />
                <small>{t("setup.nicknameHint")}</small>
              </label>
              <div className="field">
                <span>{t("setup.age")}</span>
                <div className="choices" role="radiogroup">
                  {AGE_GROUPS.map((a) => (
                    <button key={a} type="button" role="radio" className="choice" aria-checked={age === a} onClick={() => setAge(a)}>
                      {t(`setup.age.${a}` as UiKey)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="field">
                <span>{t("setup.method")}</span>
                <MethodPicker value={method} onChange={setMethod} />
              </div>
              <div className="field">
                <span>{t("setup.level")}</span>
                <div className="choices" role="radiogroup">
                  {LEVELS.map((l) => (
                    <button key={l} type="button" role="radio" className="choice" aria-checked={level === l} onClick={() => setLevel(l)}>
                      {t(`setup.level.${l}` as UiKey)}
                    </button>
                  ))}
                </div>
                <small>{t("setup.levelHint")}</small>
              </div>
              <div className="field">
                <span>{t("setup.font")}</span>
                <FontPicker value={font} onChange={setFont} />
              </div>
            </>
          )}
          {step === 3 && (
            <div className="field">
              <span>{t("setup.interests")}</span>
              <InterestPicker value={interests} onChange={setInterests} />
              <small>{t("setup.interestsHint")}</small>
            </div>
          )}
          <button className="btn btn-primary btn-big btn-block" type="submit" disabled={busy || !nickname.trim()} data-testid="setup-next">
            {step < total ? t("common.next") : t("setup.create")}
          </button>
        </form>
      </div>
    </main>
  );
}
