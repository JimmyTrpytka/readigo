import type { JSX } from "react";
import type { Pet, PetSpecies } from "../../domain/profile/types";
import { BodyClip, wearableLayer } from "../../art/wearables";
import "./pet.css";

export type PetPose = "idle" | "eat" | "play" | "giggle" | "wear" | "cheer" | "think" | "oops";

const INK = "#2B2340";
const SW = 4;

interface Props {
  species: PetSpecies;
  color: string;
  stage?: number;
  pose?: PetPose;
  wearing?: Pet["wearing"];
  abilities?: string[];
  className?: string;
  title?: string;
  /** Mění se při každé reakci, aby se animace spustila znovu. */
  poseKey?: number;
}

const darker = (hex: string, amt = 0.18) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amt)));
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amt)));
  const b = Math.max(0, Math.round((n & 255) * (1 - amt)));
  return `rgb(${r},${g},${b})`;
};

function Tail({ species, color }: { species: PetSpecies; color: string }) {
  switch (species) {
    case "dog":
      return <path d="M138 150c18-4 26-20 22-32" stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" className="pet-tail" />;
    case "cat":
      return (
        <path d="M138 160c26 0 34-26 20-44" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" className="pet-tail" />
      );
    case "fox":
      return (
        <g className="pet-tail">
          <path d="M132 160c30 8 50-14 40-46-6 18-24 22-40 26z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M168 118c4 10 2 18-4 24l-8-10z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
    case "dragon":
      return (
        <g className="pet-tail">
          <path d="M134 164c22 6 38-4 42-22" stroke={INK} strokeWidth={SW + 10} fill="none" strokeLinecap="round" />
          <path d="M134 164c22 6 38-4 42-22" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M172 136l12-8-2 16z" fill="#FFC94D" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
    case "unicorn":
      return (
        <path
          d="M138 152c14 4 22 18 16 32-4-8-12-12-18-14z"
          fill="#A99BFF"
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
          className="pet-tail"
        />
      );
    case "bublin":
      return null;
  }
}

function Wings({ species, color }: { species: PetSpecies; color: string }) {
  if (species === "dragon")
    return (
      <g className="pet-wings">
        <path d="M62 128c-26-14-40-2-44 14 12-4 22 0 30 8z" fill={darker(color, 0.1)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M138 128c26-14 40-2 44 14-12-4-22 0-30 8z" fill={darker(color, 0.1)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      </g>
    );
  if (species === "bublin")
    return (
      <g className="pet-wings">
        <ellipse cx="56" cy="130" rx="20" ry="12" fill="#fff" stroke={INK} strokeWidth={3} transform="rotate(-25 56 130)" />
        <ellipse cx="144" cy="130" rx="20" ry="12" fill="#fff" stroke={INK} strokeWidth={3} transform="rotate(25 144 130)" />
      </g>
    );
  return null;
}

function Ears({ species, color }: { species: PetSpecies; color: string }) {
  const inner = "#FFB3C7";
  switch (species) {
    case "dog":
      return (
        <>
          <path d="M58 58c-18 4-22 34-10 46 8-6 14-20 16-38z" fill={darker(color, 0.25)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" className="pet-ear-l" />
          <path d="M142 58c18 4 22 34 10 46-8-6-14-20-16-38z" fill={darker(color, 0.25)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" className="pet-ear-r" />
        </>
      );
    case "cat":
      return (
        <>
          <path d="M60 62l4-34 28 20z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M140 62l-4-34-28 20z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M66 54l2-16 12 10z" fill={inner} />
          <path d="M134 54l-2-16-12 10z" fill={inner} />
        </>
      );
    case "fox":
      return (
        <>
          <path d="M58 66l2-44 34 26z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M142 66l-2-44-34 26z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M60 36l1-12 10 8z" fill={INK} />
          <path d="M140 36l-1-12-10 8z" fill={INK} />
        </>
      );
    case "dragon":
      return (
        <>
          <path d="M70 46l-6-22 18 14z" fill="#FFC94D" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M130 46l6-22-18 14z" fill="#FFC94D" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M52 78l-16-6 14 18z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M148 78l16-6-14 18z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </>
      );
    case "unicorn":
      return (
        <>
          <path d="M66 52l-2-24 20 14z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M134 52l2-24-20 14z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </>
      );
    case "bublin":
      return (
        <g className="pet-antenna">
          <path d="M100 36c-2-10 4-18 10-20" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          <path
            d="M112 6l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"
            fill="#FFC94D"
            stroke={INK}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

function HeadExtras({ species }: { species: PetSpecies }) {
  if (species === "unicorn")
    return (
      <>
        <path d="M58 56c-4-22 20-30 30-22-14 0-18 10-16 18-6 0-10 2-14 4z" fill="#FFB3C7" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M60 70c-12-6-14-20-4-26 0 10 4 16 10 20z" fill="#A99BFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M92 38l8-34 8 34z" fill="#FFC94D" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M95 28l10-3M97 18l7-2" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      </>
    );
  if (species === "dragon")
    return <path d="M90 38l6-10 4 8 4-8 6 10" fill="#FFC94D" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  return null;
}

function Face({ species, pose, color }: { species: PetSpecies; pose: PetPose; color: string }) {
  const happyEyes = pose === "giggle" || pose === "cheer";
  const eyes = happyEyes ? (
    <>
      <path d="M74 84q8-10 16 0" stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <path d="M110 84q8-10 16 0" stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />
    </>
  ) : (
    <g className="pet-eyes">
      <ellipse cx="82" cy="84" rx="8" ry="10" fill={INK} />
      <ellipse cx="118" cy="84" rx="8" ry="10" fill={INK} />
      <circle cx="85" cy="80" r="3" fill="#fff" />
      <circle cx="121" cy="80" r="3" fill="#fff" />
    </g>
  );
  const muzzle =
    species === "dog" || species === "fox" ? (
      <ellipse cx="100" cy="104" rx="22" ry="15" fill={species === "fox" ? "#fff" : darker(color, -0.25)} stroke={INK} strokeWidth={3} />
    ) : null;
  const nose =
    species === "unicorn" || species === "bublin" ? null : (
      <ellipse cx="100" cy={species === "dog" || species === "fox" ? 98 : 99} rx="7" ry="5" fill={species === "cat" ? "#FF7A6B" : INK} />
    );
  let mouth: JSX.Element;
  if (pose === "eat") {
    mouth = <ellipse cx="100" cy="112" rx="9" ry="8" fill="#D9574A" stroke={INK} strokeWidth={3} className="pet-chomp" />;
  } else if (pose === "cheer" || pose === "giggle" || pose === "play") {
    mouth = <path d="M88 108q12 14 24 0z" fill="#D9574A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  } else if (pose === "oops") {
    mouth = <ellipse cx="100" cy="112" rx="6" ry="5" fill={INK} />;
  } else if (pose === "think") {
    mouth = <ellipse cx="104" cy="112" rx="5" ry="4" fill={INK} />;
  } else {
    mouth = <path d="M90 108q10 9 20 0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
  }
  return (
    <>
      {muzzle}
      {eyes}
      <ellipse cx="66" cy="102" rx="9" ry="6" fill="#FF8FA8" opacity={0.55} />
      <ellipse cx="134" cy="102" rx="9" ry="6" fill="#FF8FA8" opacity={0.55} />
      {nose}
      {mouth}
      {species === "cat" && (
        <g stroke={INK} strokeWidth={2.2} strokeLinecap="round">
          <path d="M56 98l-16-3M56 104l-16 3M144 98l16-3M144 104l16 3" />
        </g>
      )}
    </>
  );
}

function Wear({ wearing }: { wearing: Pet["wearing"] }) {
  return (
    <>
      {wearing.neck === "scarf" && (
        <g>
          <path d="M64 128q36 18 72 0l-2 12q-34 16-68 0z" fill="#FF7A6B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M120 136l6 26 10-4-6-24z" fill="#FF7A6B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M72 134q28 12 56 0" stroke="#fff" strokeWidth={3} strokeDasharray="6 6" fill="none" />
        </g>
      )}
      {wearing.face === "glasses" && (
        <g fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={3.5}>
          <circle cx="82" cy="84" r="15" />
          <circle cx="118" cy="84" r="15" />
          <path d="M97 84h6M67 82l-12-4M133 82l12-4" fill="none" />
        </g>
      )}
      {wearing.head === "hat" && (
        <g>
          <ellipse cx="100" cy="42" rx="44" ry="9" fill="#7E6CF0" stroke={INK} strokeWidth={3} />
          <path d="M72 42c0-26 56-26 56 0z" fill="#A99BFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M74 36h52" stroke="#FFC94D" strokeWidth={5} />
        </g>
      )}
      {wearing.neck === "bowtie" && (
        <g transform="translate(100 130)">
          <path d="M0 0l-20-11v22zM0 0l20-11v22z" fill="#7CC8FF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <circle cx="-12" cy="-2" r="2.5" fill="#fff" />
          <circle cx="12" cy="2" r="2.5" fill="#fff" />
          <rect x="-6" y="-6" width="12" height="12" rx="4" fill="#4BA3E3" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {wearing.face === "sunglasses" && (
        <g stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
          <path d="M66 76h30q0 22-15 22t-15-22z" fill={INK} />
          <path d="M104 76h30q0 22-15 22t-15-22z" fill={INK} />
          <path d="M96 78q4-4 8 0M66 78l-11-4M134 78l11-4" fill="none" />
          <path d="M72 82h8M110 82h8" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        </g>
      )}
      {wearing.head === "crown" && (
        <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
          <path d="M74 44l-2-28 14 13 14-19 14 19 14-13-2 28z" fill="#FFC94D" />
          <rect x="72" y="40" width="56" height="9" rx="4" fill="#F2A93B" />
          <circle cx="100" cy="32" r="4.5" fill="#FF7A6B" />
          <circle cx="86" cy="36" r="3" fill="#7CC8FF" />
          <circle cx="114" cy="36" r="3" fill="#5CC17A" />
        </g>
      )}
      {wearing.head === "bow" && (
        <g transform="translate(132 44) rotate(15)">
          <path d="M0 0l-20-12v24zM0 0l20-12v24z" fill="#FF7A6B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <circle r="6" fill="#FFB3C7" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </>
  );
}

function Abilities({ abilities }: { abilities: string[] }) {
  return (
    <>
      {abilities.includes("rainbow") && (
        <g opacity={0.7} fill="none" strokeWidth={8}>
          <path d="M20 170a80 80 0 0 1 160 0" stroke="#FF7A6B" />
          <path d="M30 170a70 70 0 0 1 140 0" stroke="#FFC94D" />
          <path d="M40 170a60 60 0 0 1 120 0" stroke="#5CC17A" />
          <path d="M50 170a50 50 0 0 1 100 0" stroke="#7CC8FF" />
        </g>
      )}
      {abilities.includes("glow") && <circle cx="100" cy="120" r="88" fill="url(#pet-glow)" />}
    </>
  );
}

function Sparkles() {
  const pts = [
    [30, 60],
    [172, 50],
    [24, 140],
    [178, 130],
  ];
  return (
    <g className="pet-sparkles">
      {pts.map(([x, y], i) => (
        <path
          key={i}
          d={`M${x} ${y! - 8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z`}
          fill="#FFC94D"
          style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    </g>
  );
}

/** Originální mazlíček (SVG). Nikdy neumírá ani netrpí – pózy jsou jen veselé nebo klidné. */
export function PetSvg({ species, color, stage = 0, pose = "idle", wearing = {}, abilities = [], className, title, poseKey }: Props) {
  const scale = stage >= 2 ? 1 : stage === 1 ? 0.93 : 0.85;
  const dance = abilities.includes("dance") && pose === "idle";
  return (
    <svg viewBox="0 0 200 200" className={`pet ${className ?? ""}`} role="img" aria-label={title}>
      <defs>
        <BodyClip />
        <radialGradient id="pet-glow">
          <stop offset="0%" stopColor="#FFF3B0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFF3B0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Abilities abilities={abilities} />
      <ellipse cx="100" cy="190" rx="52" ry="8" fill="rgba(43,35,64,0.14)" />
      <g
        key={poseKey}
        className={`pet-body pose-${pose} ${dance ? "pet-dance" : ""}`}
        style={{ transform: `scale(${scale})`, transformOrigin: "100px 192px" }}
      >
        {wearableLayer(Object.values(wearing), "back")}
        <Tail species={species} color={color} />
        <Wings species={species} color={color} />
        <ellipse cx="78" cy="184" rx="15" ry="9" fill={darker(color, 0.12)} stroke={INK} strokeWidth={SW} />
        <ellipse cx="122" cy="184" rx="15" ry="9" fill={darker(color, 0.12)} stroke={INK} strokeWidth={SW} />
        <ellipse cx="100" cy="148" rx="44" ry="38" fill={color} stroke={INK} strokeWidth={SW} />
        <ellipse cx="100" cy="156" rx="26" ry="22" fill="#fff" opacity={0.5} />
        {species === "dragon" && (
          <path d="M84 140h32M86 152h28M90 164h20" stroke={darker(color, 0.2)} strokeWidth={3} strokeLinecap="round" />
        )}
        {wearableLayer(Object.values(wearing), "body")}
        <g className="pet-head">
          <Ears species={species} color={color} />
          <circle cx="100" cy="84" r="52" fill={color} stroke={INK} strokeWidth={SW} />
          <ellipse cx="84" cy="56" rx="16" ry="9" fill="#fff" opacity={0.35} transform="rotate(-20 84 56)" />
          <HeadExtras species={species} />
          <Face species={species} pose={pose} color={color} />
        </g>
        <Wear wearing={wearing} />
        {wearableLayer(Object.values(wearing), "front")}
      </g>
      {abilities.includes("sparkle") && <Sparkles />}
    </svg>
  );
}
