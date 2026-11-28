import type { AudioEntry } from "../../audio/manifest";

/**
 * Abstraktní zvuková vrstva. UI volá jen `say(key)`; služba rozhodne:
 * 1) nahrávka z `public/audio/<lang>/` (pokud je v index.json),
 * 2) systémový TTS (jen když klíč nemá ttsOk=false),
 * 3) jinak „unavailable“ → UI ukáže názorné zadání.
 */
export type SayResult = "recording" | "tts" | "unavailable" | "muted";
export type VoiceStatus = "ready" | "no-voice" | "unsupported" | "checking";

export interface AudioSettings {
  voice: boolean;
  effects: boolean;
  music: boolean;
}

type Listener = (s: VoiceStatus) => void;

export class AudioService {
  private entries = new Map<string, AudioEntry>();
  private recordings = new Set<string>();
  private settings: AudioSettings = { voice: true, effects: true, music: false };
  private voice: SpeechSynthesisVoice | null = null;
  private status: VoiceStatus = "checking";
  private listeners = new Set<Listener>();
  private current: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private musicNodes: { stop: () => void } | null = null;

  constructor(
    private lang: string,
    private bcp47: string,
  ) {}

  loadManifest(entries: AudioEntry[]) {
    this.entries = new Map(entries.map((e) => [e.key, e]));
  }

  async loadRecordings(baseUrl: string) {
    try {
      const res = await fetch(`${baseUrl}audio/${this.lang}/index.json`);
      if (!res.ok) return;
      const keys = (await res.json()) as unknown;
      if (Array.isArray(keys)) this.recordings = new Set(keys.filter((k): k is string => typeof k === "string"));
    } catch {
      /* bez nahrávek – použije se TTS */
    }
  }

  setSettings(s: AudioSettings) {
    this.settings = s;
    if (!s.voice) this.stop();
    if (s.music) this.startMusic();
    else this.stopMusic();
  }

  getSettings() {
    return this.settings;
  }

  // ---------- voice detection ----------
  detectVoice() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      this.setStatus("unsupported");
      return;
    }
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const prefix = this.bcp47.slice(0, 2).toLowerCase();
      const v =
        voices.find((x) => x.lang.toLowerCase() === this.bcp47.toLowerCase()) ??
        voices.find((x) => x.lang.toLowerCase().startsWith(prefix));
      this.voice = v ?? null;
      if (v) this.setStatus("ready");
      else if (voices.length > 0) this.setStatus("no-voice");
      return !!v;
    };
    if (!pickVoice()) {
      window.speechSynthesis.addEventListener?.("voiceschanged", () => pickVoice());
      // některé prohlížeče hlasy nenahlásí nikdy → po chvíli uzavřít jako „bez hlasu“
      setTimeout(() => {
        if (this.status === "checking") this.setStatus(this.voice ? "ready" : "no-voice");
      }, 2500);
    }
  }

  private setStatus(s: VoiceStatus) {
    this.status = s;
    this.listeners.forEach((l) => l(s));
  }

  getVoiceStatus(): VoiceStatus {
    return this.status;
  }

  onVoiceStatus(l: Listener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  /** Může tento klíč zaznít? (pro UI – tlačítko poslechu se nenabídne naprázdno) */
  canSay(key: string): boolean {
    if (this.recordings.has(key)) return true;
    const e = this.entries.get(key);
    return !!e && e.ttsOk && this.status === "ready";
  }

  hasRecording(key: string) {
    return this.recordings.has(key);
  }

  // ---------- speech ----------
  stop() {
    this.current?.pause();
    this.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  /**
   * Přehraje klíč. `vars` nahradí {pet} apod. v TTS textu. `fallbackText`
   * slouží pro dynamické věty mimo manifest (např. co říká mazlíček).
   */
  async say(key: string, opts: { vars?: Record<string, string>; fallbackText?: string } = {}): Promise<SayResult> {
    if (!this.settings.voice) return "muted";
    this.stop();
    // Nahrávka má přednost; jen věta s dosazovaným jménem ({pet}) musí jít přes TTS.
    const needsVars = !!opts.vars && !!this.entries.get(key)?.text.includes("{");
    if (this.recordings.has(key) && !needsVars) {
      try {
        const audio = new Audio(`${import.meta.env.BASE_URL}audio/${this.lang}/${key}.mp3`);
        this.current = audio;
        await audio.play();
        return "recording";
      } catch {
        /* spadne na TTS */
      }
    }
    const entry = this.entries.get(key);
    if (entry && !entry.ttsOk) return "unavailable";
    let text = entry?.text ?? opts.fallbackText;
    if (!text) return "unavailable";
    for (const [k, v] of Object.entries(opts.vars ?? {})) text = text.replaceAll(`{${k}}`, v);
    return this.speak(text);
  }

  /**
   * Počká, až dozní právě přehrávaná nahrávka nebo TTS (nejdéle maxMs),
   * aby další úloha neusekla pochvalu.
   */
  async waitIdle(maxMs = 3000): Promise<void> {
    const start = Date.now();
    const busy = () =>
      (this.current && !this.current.paused && !this.current.ended) ||
      (typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis.speaking);
    while (busy() && Date.now() - start < maxMs) await new Promise((r) => setTimeout(r, 100));
  }

  /** Přímé vyslovení dynamického textu (např. slovo, které mazlíček čte). */
  speak(text: string): SayResult {
    if (!this.settings.voice) return "muted";
    if (this.status !== "ready" || !this.voice) return "unavailable";
    this.stop();
    // TTS dostává vždy malá písmena – velká by mohla číst jako zkratku (K-O-L-O)
    const u = new SpeechSynthesisUtterance(text.toLocaleLowerCase(this.bcp47));
    u.voice = this.voice;
    u.lang = this.voice.lang;
    u.rate = 0.85;
    u.pitch = 1.05;
    window.speechSynthesis.speak(u);
    return "tts";
  }

  // ---------- effects (syntetizované, bez souborů) ----------
  private audioCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    this.ctx ??= new Ctor();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.12) {
    const ctx = this.audioCtx();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    const t = ctx.currentTime + start;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  effect(name: "tap" | "correct" | "retry" | "coin" | "fanfare" | "pop") {
    if (!this.settings.effects) return;
    switch (name) {
      case "tap":
        this.tone(660, 0, 0.08, "triangle", 0.06);
        break;
      case "pop":
        this.tone(520, 0, 0.1, "sine", 0.1);
        this.tone(780, 0.05, 0.1, "sine", 0.08);
        break;
      case "correct":
        this.tone(660, 0, 0.15, "triangle");
        this.tone(880, 0.1, 0.25, "triangle");
        break;
      case "retry":
        // jemné, ne „chybové“ bzučení
        this.tone(440, 0, 0.15, "sine", 0.08);
        this.tone(392, 0.12, 0.2, "sine", 0.07);
        break;
      case "coin":
        this.tone(988, 0, 0.08, "square", 0.04);
        this.tone(1319, 0.07, 0.18, "square", 0.04);
        break;
      case "fanfare":
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.3, "triangle", 0.1));
        break;
    }
  }

  // ---------- music: tichá pentatonická smyčka ----------
  startMusic() {
    if (this.musicNodes || !this.settings.music) return;
    const ctx = this.audioCtx();
    if (!ctx) return;
    const notes = [392, 440, 523, 587, 659, 587, 523, 440];
    let i = 0;
    let stopped = false;
    const tick = () => {
      if (stopped) return;
      const f = notes[i % notes.length]!;
      this.tone(f / 2, 0, 1.6, "sine", 0.025);
      if (i % 2 === 0) this.tone(f, 0.4, 0.9, "sine", 0.018);
      i++;
    };
    tick();
    const id = window.setInterval(tick, 900);
    this.musicNodes = {
      stop: () => {
        stopped = true;
        window.clearInterval(id);
      },
    };
  }

  stopMusic() {
    this.musicNodes?.stop();
    this.musicNodes = null;
  }
}
