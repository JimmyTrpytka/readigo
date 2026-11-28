import { useEffect, useState } from "react";
import { repo } from "../../app/services";
import { useT } from "../../i18n";
import { BackButton } from "../common";

const nowMs = () => Date.now();

async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  if (crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // nouzově (nezabezpečený kontext) – PIN je jen rodičovská brána, ne ochrana dat
  let h = 0;
  for (const b of data) h = (h * 31 + b) | 0;
  return `x${h}`;
}

/** Rodičovská brána – lokální PIN. Odděluje rodičovskou část od dětské hry. */
export function ParentGate({ onPass, backTo = "" }: { onPass: () => void; backTo?: string }) {
  const t = useT();
  const [stored, setStored] = useState<string | null | undefined>(undefined);
  const [pin, setPin] = useState("");
  const [first, setFirst] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reset, setReset] = useState(false);
  const [answer, setAnswer] = useState("");
  const [q] = useState(() => ({ a: 6 + Math.floor(Math.random() * 4), b: 6 + Math.floor(Math.random() * 4) }));

  useEffect(() => {
    void repo.getMeta<string>("parentPin").then((v) => setStored(v ?? null));
  }, []);

  const submit = async (value: string) => {
    const h = await repo.ensureHousehold(nowMs());
    if (stored) {
      if ((await hashPin(value, h.id)) === stored) onPass();
      else {
        setError(t("gate.wrong"));
        setPin("");
      }
      return;
    }
    if (!first) {
      setFirst(value);
      setPin("");
      return;
    }
    if (first !== value) {
      setError(t("gate.mismatch"));
      setFirst(null);
      setPin("");
      return;
    }
    await repo.setMeta("parentPin", await hashPin(value, h.id));
    onPass();
  };

  const press = (d: string) => {
    setError(null);
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) void submit(next);
  };

  if (stored === undefined) return null;

  const label = stored ? t("gate.enterPin") : first ? t("gate.confirmPin") : t("gate.setPin");

  return (
    <main className="screen bg-parent parent-ui">
      <div className="container narrow stack">
        <div className="topbar">
          <BackButton to={backTo} />
          <h1 className="title">{t("gate.title")}</h1>
        </div>
        {reset ? (
          <form
            className="card stack"
            onSubmit={async (e) => {
              e.preventDefault();
              if (Number(answer) === q.a * q.b) {
                await repo.setMeta("parentPin", null);
                setStored(null);
                setReset(false);
              } else setError(t("gate.wrong"));
            }}
          >
            <label className="field">
              <span>{t("gate.resetQuestion", { a: q.a, b: q.b })}</span>
              <input className="input" inputMode="numeric" value={answer} onChange={(e) => setAnswer(e.target.value)} autoFocus />
            </label>
            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary">{t("common.continue")}</button>
          </form>
        ) : (
          <div className="card stack center-col">
            <p className="gate-label">{label}</p>
            <div className="pin-dots" aria-label={label}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`pin-dot ${i < pin.length ? "on" : ""}`} />
              ))}
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="pinpad">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((d, i) =>
                d === "" ? (
                  <span key={i} />
                ) : (
                  <button
                    key={i}
                    className="btn pin-key"
                    aria-label={d === "⌫" ? t("common.back") : d}
                    data-testid={`pin-${d}`}
                    onClick={() => (d === "⌫" ? setPin(pin.slice(0, -1)) : press(d))}
                  >
                    {d}
                  </button>
                ),
              )}
            </div>
            {stored && (
              <button className="btn btn-quiet" onClick={() => setReset(true)}>
                {t("gate.forgot")}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
