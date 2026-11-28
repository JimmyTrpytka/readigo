import type { JSX } from "react";
import type { WearSlot } from "../domain/economy/types";
import type { ArtComponent } from "./types";
import { ART } from "./types";

/**
 * Oblečky pro mazlíčka (druhá vlna). Každý kousek je nakreslený jednou
 * v souřadnicích mazlíčka (viewBox 0 0 200 200: hlava = kruh se středem 100,84
 * a poloměrem 52, tělo = elipsa 100,148 / 44×38) a obrázek do obchodu je
 * výřez stejné kresby. Kousky na tělo mají vlastní obrázek do obchodu.
 *
 * Vrstvy: "back" se kreslí za mazlíčkem, "body" přes bříško (pod hlavou),
 * ostatní (hlava, obličej, krk) navrch.
 */

const INK = ART.ink;
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export interface Wearable {
  slot: WearSlot;
  /** Kresba na mazlíčkovi (souřadnice 0–200). */
  onPet: JSX.Element;
  /** Výřez kresby pro obrázek v obchodě (x y šířka výška). */
  crop?: string;
  /** Samostatný obrázek do obchodu (viewBox 0 0 120 120), když výřez nestačí. */
  shop?: JSX.Element;
}

/** Ořez podle tvaru bříška – tričko a svetřík „sedí“ na každém druhu. */
export const BODY_CLIP_ID = "pet-body-clip";
export function BodyClip() {
  return (
    <clipPath id={BODY_CLIP_ID}>
      <ellipse cx="100" cy="148" rx="44" ry="38" />
    </clipPath>
  );
}
const bodyOutline = <ellipse cx="100" cy="148" rx="44" ry="38" fill="none" stroke={INK} strokeWidth={4} />;

function flower(x: number, y: number, color: string, r = 5.5) {
  return (
    <g key={`${x}-${y}`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return <circle key={i} cx={x + r * 1.1 * Math.cos(a)} cy={y + r * 1.1 * Math.sin(a)} r={r} fill={color} stroke={INK} strokeWidth={2} />;
      })}
      <circle cx={x} cy={y} r={r * 0.75} fill={ART.sun} stroke={INK} strokeWidth={2} />
    </g>
  );
}

const PEARLS = Array.from({ length: 9 }, (_, i) => {
  const x = 66 + i * 8.5;
  return { x, y: 133 - ((x - 100) * (x - 100)) / 170 };
});

/** Tvar trička pro obrázek v obchodě (120×120). */
function shirtShape(fill: string, extra: JSX.Element) {
  return (
    <>
      <ellipse cx={60} cy={108} rx={36} ry={5} fill={ART.shadow} />
      <path {...S} fill={fill} d="M40 22 L22 30 L10 54 L28 62 L34 50 L34 100 L86 100 L86 50 L92 62 L110 54 L98 30 L80 22 Q60 36 40 22 Z" />
      {extra}
    </>
  );
}

export const WEARABLES: Record<string, Wearable> = {
  // ---------- hlava ----------
  cap: {
    slot: "head",
    crop: "48 6 120 70",
    onPet: (
      <g>
        <path {...S} fill={ART.coral} d="M62 48 Q62 16 100 14 Q138 16 138 48 Z" />
        <path {...S} fill={ART.coralDark} d="M124 46 Q150 40 164 50 Q146 58 122 52 Z" />
        <path fill="none" stroke={ART.white} strokeWidth={3} strokeLinecap="round" opacity={0.7} d="M100 16 L100 46 M78 22 Q74 34 74 46" />
        <circle {...S} fill={ART.white} cx={100} cy={14} r={4} />
      </g>
    ),
  },
  tophat: {
    slot: "head",
    crop: "52 -14 96 70",
    onPet: (
      <g transform="rotate(-8 100 40)">
        <ellipse {...S} fill={INK} cx={100} cy={42} rx={38} ry={8} />
        <rect {...S} fill={INK} x={78} y={-6} width={44} height={46} rx={4} />
        <rect x={79.5} y={26} width={41} height={9} fill={ART.coral} />
        <path fill="none" stroke={ART.white} strokeWidth={3} strokeLinecap="round" opacity={0.4} d="M86 2 L86 22" />
      </g>
    ),
  },
  partyhat: {
    slot: "head",
    crop: "76 -16 90 76",
    onPet: (
      <g transform="rotate(16 118 46)">
        <path {...S} fill={ART.sky} d="M98 46 L118 -4 L138 46 Z" />
        <path fill="none" stroke={ART.pink} strokeWidth={5} d="M106 28 L130 28 M102 38 L134 38 M110 16 L126 16" />
        <path {...S} fill="none" d="M98 46 L118 -4 L138 46 Z" />
        <circle {...S} fill={ART.sun} cx={118} cy={-6} r={7} />
      </g>
    ),
  },
  flowerband: {
    slot: "head",
    crop: "40 8 120 60",
    onPet: (
      <g>
        <path fill="none" stroke={ART.leafDark} strokeWidth={4} strokeLinecap="round" d="M52 58 Q100 14 148 58" />
        {[
          [56, 52, ART.pink],
          [72, 36, ART.white],
          [100, 28, ART.coral],
          [128, 36, ART.white],
          [144, 52, ART.lavender],
        ].map(([x, y, c]) => flower(x as number, y as number, c as string))}
      </g>
    ),
  },

  // ---------- obličej ----------
  heartglasses: {
    slot: "face",
    crop: "52 60 96 50",
    onPet: (
      <g {...S} strokeWidth={3.5}>
        {[82, 118].map((x) => (
          <path
            key={x}
            fill={ART.pink}
            fillOpacity={0.75}
            d={`M${x} 98 Q${x - 22} 84 ${x - 16} 74 Q${x - 8} 66 ${x} 76 Q${x + 8} 66 ${x + 16} 74 Q${x + 22} 84 ${x} 98 Z`}
          />
        ))}
        <path fill="none" d="M98 80 Q100 76 102 80 M66 78 L56 74 M134 78 L144 74" />
      </g>
    ),
  },
  mask: {
    slot: "face",
    crop: "44 58 112 50",
    onPet: (
      <g>
        <path d="M52 78 L40 70 L44 86 Z" fill={ART.coralDark} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path
          fillRule="evenodd"
          fill={ART.coral}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
          d="M52 74 Q100 62 148 74 Q150 92 136 98 Q118 100 100 92 Q82 100 64 98 Q50 92 52 74 Z M72 84 a10 12 0 1 0 20 0 a10 12 0 1 0 -20 0 Z M108 84 a10 12 0 1 0 20 0 a10 12 0 1 0 -20 0 Z"
        />
      </g>
    ),
  },
  mustache: {
    slot: "face",
    crop: "66 88 68 34",
    onPet: (
      <g {...S} fill={ART.brownDark}>
        <path d="M100 104 Q92 98 82 102 Q74 106 70 100 Q72 114 86 112 Q94 110 100 106 Z" />
        <path d="M100 104 Q108 98 118 102 Q126 106 130 100 Q128 114 114 112 Q106 110 100 106 Z" />
      </g>
    ),
  },

  // ---------- krk ----------
  pearls: {
    slot: "neck",
    crop: "56 110 88 40",
    onPet: (
      <g>
        {PEARLS.map((p) => (
          <circle key={p.x} cx={p.x} cy={p.y} r={5} fill={ART.white} stroke={INK} strokeWidth={2.5} />
        ))}
        <circle cx={100} cy={142} r={7} fill={ART.pink} stroke={INK} strokeWidth={2.5} />
      </g>
    ),
  },
  medal: {
    slot: "neck",
    crop: "70 116 60 60",
    onPet: (
      <g>
        <path {...S} fill={ART.sky} d="M80 124 L94 124 L104 150 L96 152 Z" />
        <path {...S} fill={ART.coral} d="M120 124 L106 124 L96 150 L104 152 Z" />
        <circle {...S} fill={ART.sun} cx={100} cy={158} r={12} />
        <path fill={ART.sunDark} d="M100 150 L102.4 155 L108 155.6 L103.8 159.4 L105 165 L100 162 L95 165 L96.2 159.4 L92 155.6 L97.6 155 Z" />
      </g>
    ),
  },
  tie: {
    slot: "neck",
    crop: "74 118 52 62",
    onPet: (
      <g>
        <path {...S} fill={ART.coralDark} d="M92 126 L108 126 L104 136 L96 136 Z" />
        <path {...S} fill={ART.coral} d="M96 136 L104 136 L112 166 L100 176 L88 166 Z" />
        <path fill="none" stroke={ART.sun} strokeWidth={3} d="M94 148 L108 144 M92 158 L110 154" />
      </g>
    ),
  },
  bandana: {
    slot: "neck",
    crop: "58 116 84 52",
    onPet: (
      <g>
        <path {...S} fill={ART.skyDark} d="M64 124 Q100 140 136 124 L100 162 Z" />
        <g fill={ART.white}>
          <circle cx={88} cy={136} r={2.5} />
          <circle cx={112} cy={136} r={2.5} />
          <circle cx={100} cy={148} r={2.5} />
          <circle cx={78} cy={130} r={2} />
          <circle cx={122} cy={130} r={2} />
        </g>
      </g>
    ),
  },

  // ---------- tělo (pod hlavou, ořez podle bříška) ----------
  tshirt: {
    slot: "body",
    onPet: (
      <g>
        <g clipPath={`url(#${BODY_CLIP_ID})`}>
          <rect x={50} y={100} width={100} height={68} fill={ART.sun} />
          <path fill="none" stroke={INK} strokeWidth={3} d="M50 166 Q100 176 150 166" />
          <path fill={ART.coral} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" d="M100 136 L104 145 L114 146 L106 152 L109 162 L100 156 L91 162 L94 152 L86 146 L96 145 Z" />
        </g>
        {bodyOutline}
      </g>
    ),
    shop: shirtShape(
      ART.sun,
      <path {...S} strokeWidth={2.5} fill={ART.coral} d="M60 52 L65 63 L77 64 L68 71 L71 83 L60 76 L49 83 L52 71 L43 64 L55 63 Z" />,
    ),
  },
  sweater: {
    slot: "body",
    onPet: (
      <g>
        <g clipPath={`url(#${BODY_CLIP_ID})`}>
          <rect x={50} y={100} width={100} height={80} fill={ART.lavender} />
          {[126, 146, 166].map((y) => (
            <rect key={y} x={50} y={y} width={100} height={9} fill={ART.white} opacity={0.85} />
          ))}
          <path fill="none" stroke={ART.lavenderDark} strokeWidth={6} d="M50 178 Q100 188 150 178" />
        </g>
        {bodyOutline}
      </g>
    ),
    shop: shirtShape(
      ART.lavender,
      <g fill={ART.white} opacity={0.85}>
        <rect x={35.5} y={58} width={49} height={8} />
        <rect x={35.5} y={78} width={49} height={8} />
      </g>,
    ),
  },
  tutu: {
    slot: "body",
    crop: "50 140 100 50",
    onPet: (
      <g>
        <path
          {...S}
          fill={ART.pink}
          d="M58 162 Q100 172 142 162 L152 176 Q146 184 138 178 Q132 188 122 180 Q114 190 104 182 Q96 190 86 182 Q76 190 70 180 Q60 186 56 178 Q50 180 48 176 Z"
        />
        <path fill="none" stroke={ART.white} strokeWidth={3} strokeLinecap="round" opacity={0.7} d="M66 170 L72 178 M100 172 L100 180 M132 170 L128 178" />
      </g>
    ),
  },

  // ---------- záda (za mazlíčkem) ----------
  cape: {
    slot: "back",
    shop: (
      <>
        <ellipse cx={60} cy={108} rx={40} ry={5} fill={ART.shadow} />
        <path {...S} fill={ART.coral} d="M38 18 Q60 28 82 18 Q100 60 104 100 Q60 110 16 100 Q20 60 38 18 Z" />
        <path fill="none" stroke={ART.coralDark} strokeWidth={4} strokeLinecap="round" d="M44 40 Q38 70 34 96 M76 40 Q82 70 86 96" />
        <circle {...S} fill={ART.sun} cx={60} cy={24} r={7} />
      </>
    ),
    onPet: (
      <g>
        <path {...S} fill={ART.coral} d="M66 118 Q34 160 40 194 Q100 202 160 194 Q166 160 134 118 Z" />
        <path fill="none" stroke={ART.coralDark} strokeWidth={4} strokeLinecap="round" d="M56 150 Q50 170 50 190 M144 150 Q150 170 150 190" />
      </g>
    ),
  },
  backpack: {
    slot: "back",
    shop: (
      <>
        <ellipse cx={60} cy={108} rx={36} ry={5} fill={ART.shadow} />
        <path fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" d="M44 30 Q60 6 76 30" />
        <rect {...S} fill={ART.leaf} x={26} y={26} width={68} height={76} rx={18} />
        <rect {...S} fill={ART.leafDark} x={38} y={62} width={44} height={28} rx={8} />
        <path fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" d="M38 72 L82 72" />
        <circle {...S} fill={ART.sun} cx={60} cy={44} r={6} />
      </>
    ),
    onPet: (
      <g>
        <rect {...S} fill={ART.leaf} x={124} y={118} width={44} height={54} rx={14} transform="rotate(8 146 145)" />
        <rect {...S} fill={ART.leafDark} x={134} y={146} width={28} height={18} rx={6} transform="rotate(8 146 145)" />
      </g>
    ),
  },
  fairywings: {
    slot: "back",
    crop: "4 92 192 96",
    onPet: (
      <g {...S} strokeWidth={2.5} fillOpacity={0.7}>
        <ellipse cx={48} cy={126} rx={30} ry={20} fill={ART.sky} transform="rotate(-24 48 126)" />
        <ellipse cx={56} cy={162} rx={20} ry={13} fill={ART.pink} transform="rotate(20 56 162)" />
        <ellipse cx={152} cy={126} rx={30} ry={20} fill={ART.sky} transform="rotate(24 152 126)" />
        <ellipse cx={144} cy={162} rx={20} ry={13} fill={ART.pink} transform="rotate(-20 144 162)" />
      </g>
    ),
  },
};

/** Kresba kousku na mazlíčkovi pro danou vrstvu (nebo null). */
export function wearableLayer(ids: (string | undefined)[], layer: "back" | "body" | "front"): JSX.Element[] {
  const out: JSX.Element[] = [];
  for (const id of ids) {
    const w = id ? WEARABLES[id] : undefined;
    if (!w) continue;
    const l = w.slot === "back" ? "back" : w.slot === "body" ? "body" : "front";
    if (l === layer) out.push(<g key={id}>{w.onPet}</g>);
  }
  return out;
}

/** Obrázky oblečků do obchodu (stejný formát jako ostatní předměty). */
export const WEARABLE_ART: Record<string, ArtComponent> = Object.fromEntries(
  Object.entries(WEARABLES).map(([id, w]) => {
    const Art: ArtComponent = ({ className, title }) =>
      w.shop ? (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden={title ? undefined : true}>
          {title && <title>{title}</title>}
          {w.shop}
        </svg>
      ) : (
        <svg viewBox={w.crop ?? "0 0 200 200"} className={className} role="img" aria-hidden={title ? undefined : true} overflow="visible">
          {title && <title>{title}</title>}
          {w.onPet}
        </svg>
      );
    return [id, Art];
  }),
);
