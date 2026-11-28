import { ART, type ArtComponent } from "./types";
import { Cheek, Eye, L, O, Shadow, Shine, Tube, art, band, starPoints } from "./kit";

/* ---------- geometry helpers (computed once at module load) ---------- */

const f = (n: number) => n.toFixed(2);
const polar = (cx: number, cy: number, r: number, a: number) => `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;

/** Football: centre pentagon, spokes and edge patches that follow the ball outline. */
function football(cx: number, cy: number, R: number) {
  const angles = [0, 1, 2, 3, 4].map((i) => -Math.PI / 2 + (i * 2 * Math.PI) / 5);
  const pent = `M${angles.map((a) => polar(cx, cy, 12, a)).join(" L")} Z`;
  const spokes = angles.map((a) => `M${polar(cx, cy, 12, a)} L${polar(cx, cy, 25, a)}`).join(" ");
  const patches = angles
    .map((a0) => {
      const a = a0 + Math.PI / 5;
      return `M${polar(cx, cy, R, a - 0.42)} L${polar(cx, cy, 27, a - 0.26)} L${polar(cx, cy, 27, a + 0.26)} L${polar(cx, cy, R, a + 0.42)} A${R} ${R} 0 0 0 ${polar(cx, cy, R, a - 0.42)} Z`;
    })
    .join(" ");
  const seams = angles.map((a0) => {
    const a = a0 + Math.PI / 5;
    return `M${polar(cx, cy, 25, a0)} L${polar(cx, cy, 27, a - 0.26)} M${polar(cx, cy, 25, a0)} L${polar(cx, cy, 27, a0 - Math.PI / 5 + 0.26)}`;
  }).join(" ");
  return { pent, spokes, patches, seams };
}
const BALL = football(60, 66, 38);

/** Crescent between an outer circle and an offset inner circle. */
function crescent(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  const a = (d * d + r1 * r1 - r2 * r2) / (2 * d);
  const h = Math.sqrt(r1 * r1 - a * a);
  const mx = x1 + (a * dx) / d;
  const my = y1 + (a * dy) / d;
  const p = [mx + (h * dy) / d, my - (h * dx) / d];
  const q = [mx - (h * dy) / d, my + (h * dx) / d];
  const [up, low] = (p[1] ?? 0) < (q[1] ?? 0) ? [p, q] : [q, p];
  const P = (pt: number[]) => `${f(pt[0] ?? 0)} ${f(pt[1] ?? 0)}`;
  return `M${P(up)} A${r1} ${r1} 0 1 0 ${P(low)} A${r2} ${r2} 0 0 1 ${P(up)} Z`;
}
const MOON = crescent(58, 60, 40, 80, 46, 34);

/** Saw teeth from (x1,y1) to (x2,y2). */
function teeth(x1: number, y1: number, x2: number, y2: number, n: number): string {
  const out: string[] = [];
  for (let i = 1; i <= n * 2; i++) {
    const t = i / (n * 2);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + (i % 2 === 1 ? 6 : 0);
    out.push(`L${f(x)} ${f(y)}`);
  }
  return out.join(" ");
}

/** Goal net grid inside a rectangle. */
function grid(x1: number, y1: number, x2: number, y2: number, step: number): string {
  const out: string[] = [];
  for (let x = x1 + step; x < x2; x += step) out.push(`M${x} ${y1} L${x} ${y2}`);
  for (let y = y1 + step; y < y2; y += step) out.push(`M${x1} ${y} L${x2} ${y}`);
  return out.join(" ");
}

const LION_MANE = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI * 2) / 12;
  return [60 + 30 * Math.cos(a), 56 + 30 * Math.sin(a)] as const;
});

/* Raspberry drupelets in a packed thimble shape, bottom rows first so upper ones overlap. */
const DRUPES: [number, number][] = [
  [60, 94],
  [53, 86], [67, 86],
  [46, 77], [60, 78], [74, 77],
  [41, 67], [53, 68], [67, 68], [79, 67],
  [40, 57], [52, 58], [60, 60], [68, 58], [80, 57],
  [44, 47], [56, 48], [64, 48], [76, 47],
];

/* ---------- the pictures ---------- */

const pes = art(
  <>
    <Shadow rx={30} />
    <Tube d="M78 94 Q94 92 96 76" w={7} color={ART.sand} />
    <ellipse {...O} fill={ART.sand} cx={60} cy={86} rx={24} ry={20} />
    <ellipse fill={ART.cream} cx={60} cy={92} rx={13} ry={12} />
    <ellipse {...O} fill={ART.sand} cx={49} cy={104} rx={8} ry={5} />
    <ellipse {...O} fill={ART.sand} cx={71} cy={104} rx={8} ry={5} />
    <circle {...O} fill={ART.sand} cx={60} cy={46} r={23} />
    <path {...O} fill={ART.coral} d="M44 64 Q60 74 76 64 L77 70 Q60 81 43 70 Z" />
    <circle {...O} strokeWidth={2.5} fill={ART.sun} cx={60} cy={77} r={4} />
    <ellipse fill={ART.brown} cx={70} cy={41} rx={7} ry={8} />
    <path {...O} fill={ART.brownDark} d="M41 28 Q27 32 29 54 Q31 64 40 60 Q43 46 46 31 Z" />
    <path {...O} fill={ART.brownDark} d="M79 28 Q93 32 91 54 Q89 64 80 60 Q77 46 74 31 Z" />
    <Eye x={51} y={43} />
    <Eye x={69} y={43} />
    <ellipse {...O} fill={ART.cream} cx={60} cy={56} rx={12} ry={9} />
    <path {...O} strokeWidth={2} fill={ART.coral} d="M56 60 Q60 71 64 60 Z" />
    <ellipse fill={ART.ink} cx={60} cy={52} rx={5} ry={3.5} />
    <path {...L} strokeWidth={2.5} d="M53 58 Q60 63 67 58" />
    <Shine d="M47 31 Q53 25 61 25" />
  </>,
);

const les = art(
  <>
    <Shadow rx={46} />
    <ellipse {...O} fill={ART.leaf} cx={60} cy={100} rx={48} ry={8} />
    <rect {...O} fill={ART.brown} x={56} y={78} width={8} height={20} rx={2} />
    <path {...O} fill={ART.leafDark} d="M60 10 L74 34 L67 34 L80 56 L72 56 L86 80 L34 80 L48 56 L40 56 L53 34 L46 34 Z" />
    <rect {...O} fill={ART.brown} x={25} y={74} width={8} height={24} rx={2} />
    <circle {...O} fill={ART.leaf} cx={29} cy={58} r={19} />
    <Shine d="M18 52 Q20 44 27 41" />
    <rect {...O} fill={ART.brown} x={88} y={80} width={7} height={18} rx={2} />
    <path {...O} fill={ART.teal} d="M91 36 L102 56 L97 56 L108 82 L74 82 L85 56 L80 56 Z" />
  </>,
);

const nos = art(
  <>
    <Shadow rx={30} />
    <circle {...O} fill={ART.sand} cx={60} cy={58} r={44} />
    <path {...L} strokeWidth={2.5} d="M30 30 Q38 25 46 29 M74 29 Q82 25 90 30" />
    <Eye x={38} y={40} r={4} />
    <Eye x={82} y={40} r={4} />
    <Cheek x={30} y={70} r={6} />
    <Cheek x={90} y={70} r={6} />
    <path
      {...O}
      fill={ART.coral}
      d="M52 30 Q48 50 40 62 Q32 78 48 82 Q54 84 60 80 Q66 84 72 82 Q88 78 80 62 Q72 50 68 30 Q60 24 52 30 Z"
    />
    <ellipse fill={ART.coralDark} cx={51} cy={74} rx={4} ry={3} />
    <ellipse fill={ART.coralDark} cx={69} cy={74} rx={4} ry={3} />
    <Shine d="M58 38 Q56 50 52 58" />
    <path {...L} d="M50 92 Q60 98 70 92" />
  </>,
);

const kos = art(
  <>
    <Shadow rx={40} />
    <Tube d="M12 94 Q60 86 108 94" w={6} color={ART.brown} />
    <ellipse {...O} fill={ART.leaf} cx={22} cy={86} rx={8} ry={4} transform="rotate(-25 22 86)" />
    <path {...L} stroke={ART.sunDark} d="M52 82 L50 92 M50 92 L46 94 M50 92 L54 94 M62 82 L62 91 M62 91 L58 93 M62 91 L66 93" />
    <path {...O} fill={ART.ink} d="M40 68 L14 76 Q12 84 20 86 L46 78 Z" />
    <ellipse {...O} fill={ART.ink} cx={58} cy={68} rx={26} ry={17} transform="rotate(-12 58 68)" />
    <path fill="none" stroke={ART.greyDark} strokeWidth={2.5} strokeLinecap="round" d="M42 64 Q56 58 70 66 M46 72 Q58 68 68 74" />
    <circle {...O} fill={ART.ink} cx={80} cy={48} r={15} />
    <path {...O} strokeWidth={2.5} fill={ART.sunDark} d="M92 44 L108 50 L92 56 Z" />
    <circle fill={ART.sun} cx={84} cy={45} r={5.5} />
    <Eye x={84} y={45} r={3} />
    <Shine d="M70 40 Q75 35 82 35" />
  </>,
);

const dum = art(
  <>
    <Shadow rx={40} />
    <rect {...O} fill={ART.brownDark} x={76} y={20} width={11} height={22} rx={2} />
    <circle fill={ART.grey} cx={84} cy={12} r={4} />
    <circle fill={ART.grey} cx={92} cy={7} r={3} />
    <rect {...O} fill={ART.cream} x={28} y={50} width={64} height={54} rx={4} />
    <path {...O} fill={ART.coral} d="M18 56 L60 18 L102 56 Z" />
    <Shine d="M34 48 L58 27" />
    <path {...O} fill={ART.brown} d="M51 104 L51 82 Q51 74 60 74 Q69 74 69 82 L69 104 Z" />
    <circle fill={ART.sun} cx={65} cy={90} r={2} />
    <rect {...O} fill={ART.sky} x={33} y={62} width={14} height={14} rx={2} />
    <rect {...O} fill={ART.sky} x={73} y={62} width={14} height={14} rx={2} />
    <path {...L} strokeWidth={2} d="M40 62 L40 76 M33 69 L47 69 M80 62 L80 76 M73 69 L87 69" />
  </>,
);

const mic = art(
  <>
    <Shadow rx={32} />
    <circle {...O} fill={ART.white} cx={60} cy={66} r={38} />
    <path fill={ART.ink} d={BALL.patches} />
    <path {...O} fill={ART.ink} d={BALL.pent} />
    <path {...L} strokeWidth={2.5} d={`${BALL.spokes} ${BALL.seams}`} />
    <circle {...L} cx={60} cy={66} r={38} />
    <Shine d="M32 52 Q36 40 46 34" />
  </>,
);

const lev = art(
  <>
    <Shadow rx={34} />
    {LION_MANE.map(([x, y]) => (
      <circle key={`${x}-${y}`} {...O} fill={ART.sunDark} cx={x} cy={y} r={12} />
    ))}
    <circle fill={ART.sunDark} cx={60} cy={56} r={32} />
    <circle {...O} fill={ART.sun} cx={43} cy={38} r={7} />
    <circle {...O} fill={ART.sun} cx={77} cy={38} r={7} />
    <circle fill={ART.pink} cx={43} cy={38} r={3} />
    <circle fill={ART.pink} cx={77} cy={38} r={3} />
    <circle {...O} fill={ART.sun} cx={60} cy={58} r={22} />
    <Eye x={52} y={52} />
    <Eye x={68} y={52} />
    <Cheek x={46} y={63} />
    <Cheek x={74} y={63} />
    <ellipse fill={ART.cream} cx={55} cy={67} rx={7} ry={6} />
    <ellipse fill={ART.cream} cx={65} cy={67} rx={7} ry={6} />
    <path {...O} strokeWidth={2.5} fill={ART.brownDark} d="M55 59 L65 59 L60 65 Z" />
    <path {...L} strokeWidth={2.5} d="M60 65 L60 69 M54 71 Q60 75 66 71" />
    <Shine d="M44 46 Q48 40 54 38" />
  </>,
);

const drak = art(
  <>
    <Shadow rx={38} />
    <Tube d="M40 94 Q18 98 16 80" w={9} color={ART.lavender} />
    <path {...O} fill={ART.coral} d="M16 80 L8 70 L22 72 Z" />
    <path {...O} fill={ART.lavenderDark} d="M48 64 Q30 30 50 16 Q52 28 62 28 Q62 38 72 40 Z" />
    <path {...O} fill={ART.coral} d="M38 70 L30 66 L36 60 Z M42 60 L34 52 L44 52 Z" />
    <ellipse {...O} fill={ART.lavender} cx={56} cy={82} rx={22} ry={20} />
    <ellipse fill={ART.sand} cx={62} cy={86} rx={11} ry={14} />
    <path fill="none" stroke={ART.sunDark} strokeWidth={2} strokeLinecap="round" d="M54 80 L70 80 M53 88 L71 88 M56 96 L68 96" />
    <ellipse {...O} fill={ART.lavender} cx={46} cy={101} rx={9} ry={5} />
    <ellipse {...O} fill={ART.lavender} cx={70} cy={101} rx={9} ry={5} />
    <Tube d="M70 74 Q78 76 78 82" w={5} color={ART.lavender} />
    <path {...O} fill={ART.sun} d="M66 34 L62 20 L74 30 Z M80 32 L84 19 L88 34 Z" />
    <ellipse {...O} fill={ART.lavender} cx={76} cy={48} rx={18} ry={15} />
    <ellipse {...O} fill={ART.lavender} cx={90} cy={54} rx={10} ry={8} />
    <ellipse fill={ART.lavender} cx={84} cy={52} rx={8} ry={7} />
    <circle fill={ART.ink} cx={94} cy={50} r={1.6} />
    <Eye x={76} y={45} r={4} />
    <Cheek x={70} y={56} />
    <path {...L} strokeWidth={2.5} d="M82 59 Q89 63 96 58" />
    <path {...O} strokeWidth={2.5} fill={ART.sun} d="M100 56 Q106 48 114 50 Q108 54 114 60 Q106 64 100 58 Z" />
    <Shine d="M64 40 Q68 35 74 34" />
  </>,
);

const kolo = art(
  <>
    <Shadow rx={46} cy={106} />
    <circle fill="none" stroke={ART.ink} strokeWidth={6} cx={30} cy={80} r={20} />
    <circle fill="none" stroke={ART.ink} strokeWidth={6} cx={90} cy={80} r={20} />
    <path
      fill="none"
      stroke={ART.greyDark}
      strokeWidth={1.8}
      d="M30 62 L30 98 M12 80 L48 80 M17 67 L43 93 M43 67 L17 93 M90 62 L90 98 M72 80 L108 80 M77 67 L103 93 M103 67 L77 93"
    />
    <Tube d="M30 80 L58 80 L48 50 Z M48 50 L84 52 M58 80 L84 52 L90 80" w={4} color={ART.coral} />
    <Tube d="M84 52 L82 38 L92 34" w={3} color={ART.greyDark} />
    <path {...O} fill={ART.brownDark} d="M38 46 Q48 42 56 46 Q48 50 38 46 Z" />
    <circle {...O} fill={ART.grey} cx={58} cy={80} r={6} />
    <Tube d="M58 80 L64 90" w={2.5} color={ART.greyDark} />
    <circle fill={ART.ink} cx={30} cy={80} r={3} />
    <circle fill={ART.ink} cx={90} cy={80} r={3} />
  </>,
);

const voda = art(
  <>
    <Shadow rx={44} cy={109} />
    <path {...O} fill={ART.sky} d="M60 10 Q86 44 84 60 A24 24 0 0 1 36 60 Q34 44 60 10 Z" />
    <Shine d="M46 56 Q46 44 54 34" />
    <circle fill={ART.white} opacity={0.7} cx={47} cy={66} r={3} />
    <path {...O} strokeWidth={2.5} fill={ART.sky} d="M24 70 Q18 76 22 80 Q28 80 24 70 Z" />
    <path {...O} strokeWidth={2.5} fill={ART.sky} d="M96 70 Q90 76 94 80 Q100 80 96 70 Z" />
    <path
      {...O}
      fill={ART.skyDark}
      d="M10 94 Q22 86 35 94 Q47 102 60 94 Q72 86 85 94 Q97 102 110 94 L110 100 Q110 106 104 106 L16 106 Q10 106 10 100 Z"
    />
    <path fill="none" stroke={ART.white} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} d="M20 98 Q26 95 32 98 M70 98 Q76 95 82 98" />
  </>,
);

const ruka = art(
  <>
    <Shadow rx={28} />
    <rect {...O} fill={ART.sand} x={36} y={54} width={54} height={50} rx={22} />
    <rect {...O} fill={ART.sand} x={37} y={26} width={12} height={42} rx={6} />
    <rect {...O} fill={ART.sand} x={50} y={16} width={12} height={50} rx={6} />
    <rect {...O} fill={ART.sand} x={63} y={20} width={12} height={46} rx={6} />
    <rect {...O} fill={ART.sand} x={76} y={32} width={11} height={36} rx={5.5} />
    <rect {...O} fill={ART.sand} x={20} y={60} width={12} height={32} rx={6} transform="rotate(-38 26 76)" />
    <rect fill={ART.sand} x={39} y={58} width={48} height={43} rx={19} />
    <path fill="none" stroke={ART.brown} strokeWidth={2.5} strokeLinecap="round" d="M48 80 Q60 86 74 78 M52 90 Q62 94 72 90" />
    <Shine d="M54 22 L54 40" />
    <Cheek x={63} y={70} r={5} />
  </>,
);

const lama = art(
  <>
    <Shadow rx={34} />
    <Tube d="M44 76 L44 101 M53 78 L53 101 M68 78 L68 101 M77 76 L77 101" w={7} color={ART.cream} />
    <path fill="none" stroke={ART.brownDark} strokeWidth={6} strokeLinecap="round" d="M44 101 L44 102 M53 101 L53 102 M68 101 L68 102 M77 101 L77 102" />
    <circle {...O} fill={ART.cream} cx={36} cy={64} r={6} />
    <ellipse {...O} fill={ART.cream} cx={60} cy={68} rx={25} ry={15} />
    <path {...O} fill={ART.cream} d="M72 64 L74 30 L90 30 L89 64 Z" />
    <ellipse fill={ART.cream} cx={60} cy={68} rx={22} ry={12.5} />
    <path {...O} fill={ART.coral} d="M44 56 Q58 51 72 55 L74 70 Q58 74 42 70 Z" />
    <path fill="none" stroke={ART.sun} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" d="M46 63 L50 60 L54 64 L58 60 L62 64 L66 60 L70 63" />
    <ellipse {...O} fill={ART.cream} cx={78} cy={12} rx={3.5} ry={9} transform="rotate(-12 78 12)" />
    <ellipse {...O} fill={ART.cream} cx={88} cy={12} rx={3.5} ry={9} transform="rotate(12 88 12)" />
    <ellipse {...O} fill={ART.cream} cx={84} cy={28} rx={12} ry={10} />
    <ellipse {...O} fill={ART.cream} cx={95} cy={32} rx={8} ry={6.5} />
    <ellipse fill={ART.cream} cx={90} cy={30} rx={6} ry={5.5} />
    <Eye x={84} y={25} r={3.2} />
    <Cheek x={86} y={33} r={3} />
    <path {...L} strokeWidth={2} d="M96 36 Q99 37 102 35" />
    <circle fill={ART.ink} cx={100} cy={30} r={1.3} />
  </>,
);

const sova = art(
  <>
    <Shadow rx={34} />
    <Tube d="M14 100 L106 100" w={6} color={ART.brown} />
    <path {...O} fill={ART.brown} d="M34 36 L30 14 L50 26 Z M86 36 L90 14 L70 26 Z" />
    <path {...O} fill={ART.brown} d="M60 20 Q90 20 90 60 Q90 98 60 98 Q30 98 30 60 Q30 20 60 20 Z" />
    <ellipse fill={ART.sand} cx={60} cy={76} rx={18} ry={19} />
    <path fill="none" stroke={ART.brown} strokeWidth={2.5} strokeLinecap="round" d="M52 70 Q55 73 58 70 M62 70 Q65 73 68 70 M56 80 Q59 83 62 80 M50 84 Q52 86 54 84 M66 84 Q68 86 70 84" />
    <path {...O} fill={ART.brownDark} d="M31 54 Q20 74 34 92 Q40 74 37 58 Z" />
    <path {...O} fill={ART.brownDark} d="M89 54 Q100 74 86 92 Q80 74 83 58 Z" />
    <circle {...O} fill={ART.cream} cx={48} cy={46} r={12} />
    <circle {...O} fill={ART.cream} cx={72} cy={46} r={12} />
    <Eye x={49} y={47} r={5} />
    <Eye x={71} y={47} r={5} />
    <path {...O} strokeWidth={2.5} fill={ART.sunDark} d="M56 55 L64 55 L60 63 Z" />
    <ellipse {...O} strokeWidth={2.5} fill={ART.sunDark} cx={51} cy={99} rx={5} ry={3} />
    <ellipse {...O} strokeWidth={2.5} fill={ART.sunDark} cx={69} cy={99} rx={5} ry={3} />
    <Shine d="M40 28 Q46 24 54 23" />
  </>,
);

const koza = art(
  <>
    <Shadow rx={34} />
    <Tube d="M42 74 L42 100 M51 76 L51 100 M68 76 L68 100 M76 74 L76 100" w={6} color={ART.white} />
    <path fill="none" stroke={ART.greyDark} strokeWidth={6} strokeLinecap="round" d="M42 100 L42 101 M51 100 L51 101 M68 100 L68 101 M76 100 L76 101" />
    <path {...O} fill={ART.white} d="M36 62 L28 52 L40 58 Z" />
    <ellipse {...O} fill={ART.white} cx={58} cy={66} rx={25} ry={14} />
    <path {...O} fill={ART.white} d="M68 60 L76 42 L90 46 L84 66 Z" />
    <ellipse fill={ART.white} cx={58} cy={66} rx={22} ry={11.5} />
    <ellipse fill={ART.grey} cx={50} cy={62} rx={8} ry={5} />
    <Tube d="M80 38 Q78 24 66 22" w={4} color={ART.sand} />
    <Tube d="M86 38 Q88 24 78 16" w={4} color={ART.sand} />
    <path {...O} fill={ART.grey} d="M78 44 L64 42 L74 50 Z" />
    <path {...O} fill={ART.white} d="M88 58 L92 72 L97 58 Z" />
    <ellipse {...O} fill={ART.white} cx={88} cy={48} rx={15} ry={10} transform="rotate(32 88 48)" />
    <Eye x={86} y={44} r={3.2} />
    <Cheek x={88} y={52} r={3} />
    <circle fill={ART.ink} cx={98} cy={55} r={1.4} />
    <path {...L} strokeWidth={2} d="M93 58 Q96 60 99 58" />
  </>,
);

const ryba = art(
  <>
    <Shadow rx={34} />
    <circle {...O} strokeWidth={2.5} fill={ART.white} opacity={0.9} cx={20} cy={34} r={4} />
    <circle {...O} strokeWidth={2.5} fill={ART.white} opacity={0.9} cx={28} cy={20} r={3} />
    <path {...O} fill={ART.coralDark} d="M44 42 Q58 24 76 42 Z" />
    <path {...O} fill={ART.coralDark} d="M50 78 Q58 92 68 78 Z" />
    <path {...O} fill={ART.coralDark} d="M84 60 L108 40 Q100 60 108 80 Z" />
    <ellipse {...O} fill={ART.coral} cx={56} cy={60} rx={34} ry={22} />
    <path fill="none" stroke={ART.coralDark} strokeWidth={2.5} strokeLinecap="round" d="M66 48 Q71 54 66 60 M76 50 Q81 56 76 62 M66 62 Q71 68 66 74 M76 62 Q80 67 76 72" />
    <path {...O} fill={ART.sun} d="M50 62 Q62 58 64 70 Q56 72 50 62 Z" />
    <circle {...O} strokeWidth={2.5} fill={ART.white} cx={36} cy={54} r={7} />
    <Eye x={36} y={54} r={4} />
    <Cheek x={36} y={66} />
    <path {...L} strokeWidth={2.5} d="M24 64 Q27 67 31 64" />
    <Shine d="M42 46 Q50 41 60 41" />
  </>,
);

const pila = art(
  <>
    <Shadow rx={42} />
    <path {...O} fill={ART.grey} d={`M12 54 L80 42 L80 78 ${teeth(80, 78, 14, 70, 10)} Q10 62 12 54 Z`} />
    <Shine d="M22 56 L70 48" />
    <circle fill={ART.greyDark} cx={22} cy={60} r={2.5} />
    <path
      {...O}
      fill={ART.coral}
      fillRule="evenodd"
      d="M76 36 Q100 28 108 46 Q112 66 104 80 Q92 88 76 82 Z M90 50 Q98 48 98 58 Q98 68 90 68 Q86 60 90 50 Z"
    />
    <circle {...O} strokeWidth={2} fill={ART.grey} cx={81} cy={48} r={2.5} />
    <circle {...O} strokeWidth={2} fill={ART.grey} cx={81} cy={72} r={2.5} />
  </>,
);

const bota = art(
  <>
    <Shadow rx={42} />
    <path {...O} fill={ART.coral} d="M28 18 L60 18 L60 58 Q64 64 76 66 L94 70 Q106 74 104 94 L26 94 Q24 56 28 18 Z" />
    <path {...O} fill={ART.cream} d="M80 67 Q102 70 104 94 L84 94 Q78 80 80 67 Z" />
    <rect {...O} fill={ART.coralDark} x={24} y={14} width={40} height={12} rx={5} />
    <path {...L} strokeWidth={2.5} d="M50 34 L60 38 M50 42 L60 46 M50 50 L60 54 M52 58 L64 62" />
    <path {...O} fill={ART.cream} d="M20 94 L106 94 Q110 94 110 99 L110 101 Q110 104 106 104 L20 104 Q18 104 18 100 Z" />
    <Shine d="M34 32 L34 70" />
    <circle {...O} strokeWidth={2} fill={ART.sun} cx={42} cy={78} r={5} />
  </>,
);

const vosa = art(
  <>
    <Shadow rx={34} />
    <ellipse {...O} fill={ART.white} opacity={0.85} cx={56} cy={38} rx={10} ry={17} transform="rotate(-24 56 38)" />
    <ellipse {...O} fill={ART.white} opacity={0.85} cx={74} cy={38} rx={10} ry={17} transform="rotate(24 74 38)" />
    <path {...L} d="M54 80 L50 90 M66 82 L66 92 M78 80 L82 90" />
    <path {...O} fill={ART.ink} d="M90 62 L106 66 L90 71 Z" />
    <ellipse fill={ART.sun} cx={66} cy={66} rx={26} ry={18} />
    <path fill={ART.ink} d={band(66, 66, 26, 18, 56, 64)} />
    <path fill={ART.ink} d={band(66, 66, 26, 18, 72, 80)} />
    <ellipse {...L} cx={66} cy={66} rx={26} ry={18} />
    <path {...L} d="M30 46 Q24 34 18 30 M40 44 Q40 32 36 24" />
    <circle fill={ART.ink} cx={18} cy={30} r={3} />
    <circle fill={ART.ink} cx={36} cy={24} r={3} />
    <circle {...O} fill={ART.sun} cx={36} cy={60} r={15} />
    <Eye x={31} y={57} />
    <Eye x={42} y={57} />
    <Cheek x={28} y={65} r={3} />
    <path {...L} strokeWidth={2.5} d="M32 66 Q37 70 42 66" />
    <Shine d="M50 58 Q54 52 60 51" />
  </>,
);

const hora = art(
  <>
    <Shadow rx={48} />
    <path {...O} fill={ART.lavender} d="M56 104 L84 52 L112 104 Z" />
    <path {...O} fill={ART.white} d="M84 52 L91 65 L86 62 L81 66 L77 65 Z" />
    <path {...O} fill={ART.grey} d="M8 104 L50 16 L94 104 Z" />
    <path fill={ART.greyDark} opacity={0.45} d="M50 16 L94 104 L70 104 L56 40 Z" />
    <path {...O} fill={ART.white} d="M50 16 L62 41 L56 37 L50 44 L44 37 L38 41 Z" />
    <path fill="none" stroke={ART.greyDark} strokeWidth={2.5} strokeLinecap="round" d="M36 70 L42 62 L46 66 M58 80 L64 72 M28 90 L34 84" />
    <Shine d="M30 76 L44 46" />
  </>,
);

const vila = art(
  <>
    <Shadow rx={28} />
    <ellipse {...O} fill={ART.sky} opacity={0.75} cx={40} cy={54} rx={13} ry={21} transform="rotate(-30 40 54)" />
    <ellipse {...O} fill={ART.sky} opacity={0.75} cx={80} cy={54} rx={13} ry={21} transform="rotate(30 80 54)" />
    <ellipse {...O} fill={ART.lavender} opacity={0.75} cx={44} cy={76} rx={8} ry={13} transform="rotate(30 44 76)" />
    <ellipse {...O} fill={ART.lavender} opacity={0.75} cx={76} cy={76} rx={8} ry={13} transform="rotate(-30 76 76)" />
    <Tube d="M54 94 L54 104 M66 94 L66 104" w={4} color={ART.sand} />
    <Tube d="M51 66 L42 80" w={4} color={ART.sand} />
    <Tube d="M69 66 L82 56" w={4} color={ART.sand} />
    <path {...O} fill={ART.pink} d="M50 60 L70 60 L84 96 Q60 102 36 96 Z" />
    <path fill="none" stroke={ART.white} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} d="M44 92 Q60 96 76 92" />
    <Tube d="M84 56 L94 36" w={2.5} color={ART.brownDark} />
    <polygon {...O} strokeWidth={2.5} fill={ART.sun} points={starPoints(96, 30, 9, 4)} />
    <path fill="none" stroke={ART.sun} strokeWidth={2.5} strokeLinecap="round" d="M106 44 L106 50 M103 47 L109 47 M84 20 L84 25 M81.5 22.5 L86.5 22.5" />
    <circle {...O} fill={ART.sun} cx={60} cy={40} r={16} />
    <circle {...O} fill={ART.sand} cx={60} cy={43} r={13} />
    <path {...O} fill={ART.sun} d="M46 42 Q46 26 60 26 Q74 26 74 42 Q68 34 60 35 Q52 34 46 42 Z" />
    <Eye x={55} y={45} r={2.6} />
    <Eye x={65} y={45} r={2.6} />
    <Cheek x={51} y={50} r={2.6} />
    <Cheek x={69} y={50} r={2.6} />
    <path {...L} strokeWidth={2} d="M57 51 Q60 53 63 51" />
  </>,
);

const auto = art(
  <>
    <Shadow rx={46} />
    <g transform="translate(0 6)">
      <path
        {...O}
        fill={ART.coral}
        d="M12 84 L12 68 Q12 60 22 59 L36 58 L46 40 Q48 36 54 36 L80 36 Q86 36 90 42 L98 58 Q108 59 108 68 L108 84 Z"
      />
      <path {...O} strokeWidth={2.5} fill={ART.sky} d="M50 42 L62 42 L62 56 L42 56 Z" />
      <path {...O} strokeWidth={2.5} fill={ART.sky} d="M68 42 L82 42 Q85 42 87 46 L92 56 L68 56 Z" />
      <path fill="none" stroke={ART.coralDark} strokeWidth={2.5} strokeLinecap="round" d="M65 58 L65 80 M54 64 L60 64 M74 64 L80 64" />
      <ellipse {...O} strokeWidth={2.5} fill={ART.sun} cx={104} cy={68} rx={3} ry={4} />
      <rect {...O} strokeWidth={2.5} fill={ART.coralDark} x={11} y={64} width={5} height={8} rx={2} />
      <Shine d="M20 64 L40 62" />
      <circle {...O} fill={ART.ink} cx={34} cy={86} r={12} />
      <circle {...O} fill={ART.ink} cx={88} cy={86} r={12} />
      <circle fill={ART.grey} cx={34} cy={86} r={5} />
      <circle fill={ART.grey} cx={88} cy={86} r={5} />
    </g>
  </>,
);

const saty = art(
  <>
    <Shadow rx={36} />
    <Tube d="M47 16 L50 36 M73 16 L70 36" w={4} color={ART.coral} />
    <path {...O} fill={ART.coral} d="M48 34 Q60 42 72 34 L74 56 L46 56 Z" />
    <path {...O} fill={ART.coral} d="M47 56 L73 56 Q86 76 96 98 Q60 108 24 98 Q34 76 47 56 Z" />
    <rect {...O} fill={ART.sun} x={44} y={52} width={32} height={8} rx={4} />
    <path {...O} strokeWidth={2.5} fill={ART.sun} d="M60 56 L50 50 L50 62 Z M60 56 L70 50 L70 62 Z" />
    <circle {...O} strokeWidth={2.5} fill={ART.sun} cx={60} cy={56} r={3} />
    <g fill={ART.white} opacity={0.8}>
      <circle cx={48} cy={74} r={3} />
      <circle cx={64} cy={70} r={3} />
      <circle cx={76} cy={84} r={3} />
      <circle cx={40} cy={90} r={3} />
      <circle cx={58} cy={88} r={3} />
      <circle cx={84} cy={96} r={2.5} />
    </g>
    <Shine d="M52 40 L52 48" />
  </>,
);

const malina = art(
  <>
    <Shadow rx={26} />
    <path {...O} fill={ART.coralDark} d="M34 50 Q34 38 60 38 Q86 38 86 50 Q86 80 60 100 Q34 80 34 50 Z" />
    {DRUPES.map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <circle stroke={ART.ink} strokeWidth={2} fill={ART.coral} cx={x} cy={y} r={6.5} />
        <circle fill={ART.white} opacity={0.75} cx={x - 2} cy={y - 2} r={1.6} />
      </g>
    ))}
    <path {...O} fill={ART.leaf} d="M60 44 L36 40 L48 34 L40 24 L56 30 L60 20 L64 30 L80 24 L72 34 L84 40 Z" />
    <Tube d="M60 26 Q60 16 68 12" w={3} color={ART.leafDark} />
  </>,
);

const koleno = art(
  <>
    <Shadow rx={42} />
    <Tube d="M14 112 L58 34 L84 92" w={22} color={ART.sand} />
    <path {...O} fill={ART.sky} d="M-2 104 L13 78 L42 95 L27 121 Z" />
    <path fill="none" stroke={ART.skyDark} strokeWidth={2.5} strokeLinecap="round" d="M17 84 L37 95" />
    <Tube d="M82 86 L85 93" w={22} color={ART.white} />
    <path {...O} fill={ART.coral} d="M72 98 Q72 90 82 90 L100 92 Q110 94 110 102 L72 102 Z" />
    <path {...O} fill={ART.cream} d="M72 102 L110 102 L110 105 L72 105 Z" />
    <g transform="rotate(-8 58 36)">
      <rect {...O} strokeWidth={2.5} fill={ART.cream} x={46} y={30} width={24} height={11} rx={4} />
      <rect fill={ART.pink} x={54} y={32} width={8} height={7} rx={1.5} />
    </g>
    <Shine d="M38 72 L50 50" />
  </>,
);

const lopata = art(
  <>
    <Shadow rx={26} />
    <g transform="rotate(20 60 60)">
      <Tube d="M60 16 L60 66" w={6} color={ART.brown} />
      <Tube d="M50 14 L70 14" w={6} color={ART.brownDark} />
      <path {...O} fill={ART.grey} d="M42 66 L78 66 L78 86 Q78 104 60 110 Q42 104 42 86 Z" />
      <rect {...O} fill={ART.greyDark} x={54} y={60} width={12} height={10} rx={2} />
      <Shine d="M48 74 L48 92" />
    </g>
  </>,
);

const koruna = art(
  <>
    <Shadow rx={40} />
    <path {...O} fill={ART.sun} d="M22 90 L16 40 L40 62 L60 30 L80 62 L104 40 L98 90 Z" />
    <rect {...O} fill={ART.sunDark} x={20} y={80} width={80} height={16} rx={5} />
    <circle {...O} fill={ART.sun} cx={16} cy={38} r={6} />
    <circle {...O} fill={ART.sun} cx={60} cy={28} r={6} />
    <circle {...O} fill={ART.sun} cx={104} cy={38} r={6} />
    <ellipse {...O} strokeWidth={2.5} fill={ART.lavender} cx={60} cy={62} rx={6} ry={8} />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={60} cy={88} r={5} />
    <circle {...O} strokeWidth={2.5} fill={ART.sky} cx={38} cy={88} r={4} />
    <circle {...O} strokeWidth={2.5} fill={ART.leaf} cx={82} cy={88} r={4} />
    <Shine d="M28 74 L24 50" />
  </>,
);

const raketa = art(
  <>
    <Shadow rx={22} cy={110} />
    <path {...O} fill={ART.sun} d="M48 88 Q60 116 72 88 Z" />
    <path fill={ART.coral} d="M54 90 Q60 106 66 90 Z" />
    <path {...O} fill={ART.coral} d="M44 62 L28 82 L28 92 L46 86 Z" />
    <path {...O} fill={ART.coral} d="M76 62 L92 82 L92 92 L74 86 Z" />
    <path {...O} fill={ART.cream} d="M60 10 Q82 30 78 62 L76 88 L44 88 L42 62 Q38 30 60 10 Z" />
    <path {...O} fill={ART.coral} d="M60 10 Q72 19 76 32 Q60 38 44 32 Q48 19 60 10 Z" />
    <rect {...O} fill={ART.greyDark} x={47} y={86} width={26} height={7} rx={2} />
    <circle {...O} fill={ART.grey} cx={60} cy={56} r={12} />
    <circle {...O} fill={ART.sky} cx={60} cy={56} r={7.5} />
    <Shine d="M50 44 Q50 60 52 76" />
  </>,
);

const zirafa = art(
  <>
    <Shadow rx={36} />
    <Tube d="M34 82 L34 103 M43 84 L43 103 M58 84 L58 103 M67 82 L67 103" w={6} color={ART.sun} />
    <path fill="none" stroke={ART.brownDark} strokeWidth={6} strokeLinecap="round" d="M34 103 L34 104 M43 103 L43 104 M58 103 L58 104 M67 103 L67 104" />
    <path {...L} d="M28 72 L22 88" />
    <path {...O} strokeWidth={2} fill={ART.brownDark} d="M22 86 L19 94 L25 92 Z" />
    <ellipse {...O} fill={ART.sun} cx={50} cy={76} rx={22} ry={13} />
    <path {...O} fill={ART.sun} d="M58 72 L74 22 L87 26 L73 76 Z" />
    <ellipse fill={ART.sun} cx={50} cy={76} rx={19} ry={10.5} />
    <path fill={ART.brown} d="M40 70 q6 -3 8 3 q-2 5 -8 3 q-4 -3 0 -6 Z M54 76 q6 -2 7 3 q-1 5 -7 3 q-4 -3 0 -6 Z M34 78 q4 -2 5 2 q0 4 -5 3 q-3 -2 0 -5 Z M74 40 q4 -2 5 2 q0 4 -5 3 q-3 -2 0 -5 Z M69 56 q5 -2 6 3 q0 4 -6 3 q-3 -3 0 -6 Z M78 30 q3 -1 3 2 q-1 3 -4 2 q-1 -2 1 -4 Z" />
    <path {...L} strokeWidth={2.5} d="M80 16 L78 6 M88 16 L90 6" />
    <circle {...O} strokeWidth={2} fill={ART.brown} cx={78} cy={6} r={3} />
    <circle {...O} strokeWidth={2} fill={ART.brown} cx={90} cy={6} r={3} />
    <ellipse {...O} fill={ART.sun} cx={73} cy={19} rx={6} ry={3} transform="rotate(-20 73 19)" />
    <ellipse {...O} fill={ART.sun} cx={87} cy={22} rx={13} ry={8.5} transform="rotate(18 87 22)" />
    <ellipse {...O} fill={ART.sand} cx={97} cy={27} rx={6} ry={5} />
    <Eye x={86} y={19} r={3} />
    <Cheek x={88} y={27} r={2.6} />
    <circle fill={ART.ink} cx={100} cy={25} r={1.2} />
  </>,
);

const dinosaurus = art(
  <>
    <Shadow rx={44} />
    <path {...O} fill={ART.leaf} d="M36 70 Q16 74 6 94 Q24 88 40 84 Z" />
    <Tube d="M40 78 L40 101 M50 80 L50 101 M68 80 L68 101 M78 78 L78 101" w={9} color={ART.leaf} />
    <ellipse {...O} fill={ART.leaf} cx={58} cy={70} rx={28} ry={18} />
    <path {...O} fill={ART.leaf} d="M72 60 Q80 30 88 20 L98 24 Q90 40 88 68 Z" />
    <ellipse fill={ART.leaf} cx={58} cy={70} rx={25} ry={15} />
    <ellipse fill={ART.leafDark} opacity={0.4} cx={58} cy={78} rx={20} ry={6} />
    <circle fill={ART.sun} cx={48} cy={62} r={4} />
    <circle fill={ART.sun} cx={62} cy={58} r={3.5} />
    <circle fill={ART.sun} cx={40} cy={70} r={3} />
    <circle fill={ART.sun} cx={86} cy={40} r={2.5} />
    <ellipse {...O} fill={ART.leaf} cx={97} cy={20} rx={13} ry={9} />
    <Eye x={98} y={17} r={3.2} />
    <Cheek x={100} y={24} r={2.8} />
    <path {...L} strokeWidth={2.2} d="M102 25 Q106 26 109 22" />
    <Shine d="M42 58 Q50 53 60 53" />
  </>,
);

const kopec = art(
  <>
    <Shadow rx={52} />
    <path {...O} fill={ART.white} d="M18 40 Q18 32 26 32 Q28 24 36 26 Q42 22 46 30 Q54 30 52 38 Q52 42 46 42 L22 42 Q18 42 18 40 Z" />
    <path {...O} fill={ART.leaf} d="M6 104 Q16 46 60 44 Q104 46 114 104 Z" />
    <Shine d="M30 66 Q38 54 50 50" />
    <path fill="none" stroke={ART.leafDark} strokeWidth={2.5} strokeLinecap="round" d="M30 88 L32 82 L34 88 M78 76 L80 70 L82 76 M88 94 L90 88 L92 94 M56 70 L58 64 L60 70" />
    <path {...L} strokeWidth={2.5} stroke={ART.leafDark} d="M70 92 L70 84" />
    <circle {...O} strokeWidth={2} fill={ART.coral} cx={70} cy={81} r={4} />
    <circle fill={ART.sun} cx={70} cy={81} r={1.6} />
  </>,
);

const konik = art(
  <>
    <Shadow rx={38} />
    <path {...O} fill={ART.brownDark} d="M34 60 Q16 62 18 90 Q24 82 28 78 Q28 70 36 66 Z" />
    <Tube d="M40 74 L40 99 M50 76 L50 99 M68 76 L68 99 M78 74 L78 99" w={7} color={ART.brown} />
    <path fill="none" stroke={ART.ink} strokeWidth={7} strokeLinecap="round" d="M40 99 L40 101 M50 99 L50 101 M68 99 L68 101 M78 99 L78 101" />
    <ellipse {...O} fill={ART.brown} cx={58} cy={64} rx={28} ry={15} />
    <path {...O} fill={ART.brown} d="M68 58 Q70 40 78 28 Q82 20 90 21 Q96 22 100 30 L106 41 Q108 49 100 50 Q94 50 90 46 Q88 52 88 60 Z" />
    <ellipse fill={ART.brown} cx={58} cy={64} rx={25} ry={12.5} />
    <path {...O} fill={ART.brown} d="M84 24 L86 12 L92 22 Z" />
    <Tube d="M85 22 Q74 30 70 50" w={6} color={ART.brownDark} />
    <ellipse fill={ART.sand} cx={102} cy={45} rx={5} ry={4} />
    <Eye x={92} y={32} r={3.2} />
    <Cheek x={94} y={40} r={3} />
    <circle fill={ART.ink} cx={103} cy={43} r={1.4} />
    <Shine d="M40 56 Q48 51 58 50" />
  </>,
);

const motyl = art(
  <>
    <Shadow rx={28} />
    <ellipse {...O} fill={ART.coral} cx={38} cy={44} rx={22} ry={18} transform="rotate(-24 38 44)" />
    <ellipse {...O} fill={ART.coral} cx={82} cy={44} rx={22} ry={18} transform="rotate(24 82 44)" />
    <ellipse {...O} fill={ART.sun} cx={44} cy={78} rx={15} ry={13} transform="rotate(20 44 78)" />
    <ellipse {...O} fill={ART.sun} cx={76} cy={78} rx={15} ry={13} transform="rotate(-20 76 78)" />
    <circle fill={ART.sun} cx={34} cy={42} r={7} />
    <circle fill={ART.sun} cx={86} cy={42} r={7} />
    <circle fill={ART.white} cx={26} cy={52} r={3} />
    <circle fill={ART.white} cx={94} cy={52} r={3} />
    <circle fill={ART.coral} cx={42} cy={80} r={4.5} />
    <circle fill={ART.coral} cx={78} cy={80} r={4.5} />
    <path {...L} d="M57 32 Q52 18 44 14 M63 32 Q68 18 76 14" />
    <circle fill={ART.ink} cx={44} cy={14} r={3} />
    <circle fill={ART.ink} cx={76} cy={14} r={3} />
    <ellipse {...O} fill={ART.lavenderDark} cx={60} cy={66} rx={6} ry={26} />
    <circle {...O} fill={ART.lavenderDark} cx={60} cy={36} r={9} />
    <circle fill={ART.white} cx={56.5} cy={35} r={2.2} />
    <circle fill={ART.white} cx={63.5} cy={35} r={2.2} />
    <path fill="none" stroke={ART.white} strokeWidth={2} strokeLinecap="round" d="M57 40 Q60 42 63 40" />
  </>,
);

const banan = art(
  <>
    <Shadow rx={40} />
    <Tube d="M24 34 L20 24" w={4} color={ART.brownDark} />
    <path {...O} fill={ART.sun} d="M18 36 Q20 88 70 94 Q96 96 106 80 Q100 74 92 77 Q70 82 50 68 Q32 54 30 34 Z" />
    <path fill="none" stroke={ART.sunDark} strokeWidth={2.5} strokeLinecap="round" d="M26 44 Q34 76 66 86" />
    <path {...O} strokeWidth={2.5} fill={ART.brownDark} d="M102 78 L108 79 L106 83 Z" />
    <Shine d="M24 52 Q28 70 42 80" />
  </>,
);

const mesic = art(
  <>
    <Shadow rx={28} />
    <path {...O} fill={ART.sun} d={MOON} />
    <path {...L} strokeWidth={2.5} d="M28 58 Q32 62 36 58" />
    <Cheek x={32} y={70} r={5} />
    <path {...L} strokeWidth={2.5} d="M38 78 Q44 82 50 78" />
    <Shine d="M30 34 Q36 26 44 23" />
  </>,
);

const kocka = art(
  <>
    <Shadow rx={32} />
    <Tube d="M78 98 Q100 96 98 76 Q97 66 90 64" w={7} color={ART.grey} />
    <path {...O} fill={ART.grey} d="M42 104 Q34 84 46 68 L74 68 Q86 84 78 104 Z" />
    <ellipse fill={ART.white} opacity={0.75} cx={60} cy={90} rx={9} ry={12} />
    <ellipse {...O} fill={ART.grey} cx={51} cy={104} rx={7} ry={4.5} />
    <ellipse {...O} fill={ART.grey} cx={69} cy={104} rx={7} ry={4.5} />
    <path {...O} fill={ART.grey} d="M37 46 L39 16 L58 31 Z" />
    <path {...O} fill={ART.grey} d="M83 46 L81 16 L62 31 Z" />
    <path fill={ART.pink} d="M42 38 L43 24 L52 31 Z M78 38 L77 24 L68 31 Z" />
    <ellipse {...O} fill={ART.grey} cx={60} cy={48} rx={25} ry={21} />
    <path fill="none" stroke={ART.greyDark} strokeWidth={2.5} strokeLinecap="round" d="M55 29 L55 35 M60 28 L60 35 M65 29 L65 35" />
    <Eye x={50} y={47} r={4} />
    <Eye x={70} y={47} r={4} />
    <Cheek x={46} y={56} r={3.5} />
    <Cheek x={74} y={56} r={3.5} />
    <path {...O} strokeWidth={2} fill={ART.pink} d="M56.5 53 L63.5 53 L60 57 Z" />
    <path {...L} strokeWidth={2.2} d="M60 57 Q57 61 53 59 M60 57 Q63 61 67 59" />
    <path {...L} strokeWidth={1.8} d="M44 54 L28 51 M44 58 L29 60 M76 54 L92 51 M76 58 L91 60" />
  </>,
);

const panenka = art(
  <>
    <Shadow rx={30} />
    <ellipse {...O} fill={ART.sand} cx={50} cy={98} rx={6} ry={8} />
    <ellipse {...O} fill={ART.sand} cx={70} cy={98} rx={6} ry={8} />
    <ellipse {...O} fill={ART.coral} cx={48} cy={104} rx={8} ry={4.5} />
    <ellipse {...O} fill={ART.coral} cx={72} cy={104} rx={8} ry={4.5} />
    <Tube d="M47 64 L36 82" w={5} color={ART.sand} />
    <Tube d="M73 64 L84 82" w={5} color={ART.sand} />
    <path {...O} fill={ART.lavender} d="M46 58 L74 58 L86 96 Q60 102 34 96 Z" />
    <path {...O} strokeWidth={2.5} fill={ART.white} d="M50 58 L60 66 L70 58 Z" />
    <circle fill={ART.sun} cx={60} cy={76} r={2.5} />
    <circle fill={ART.sun} cx={60} cy={86} r={2.5} />
    <circle {...O} fill={ART.brownDark} cx={38} cy={40} r={8} />
    <circle {...O} fill={ART.brownDark} cx={82} cy={40} r={8} />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={33} cy={34} r={3.5} />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={87} cy={34} r={3.5} />
    <circle {...O} fill={ART.sand} cx={60} cy={40} r={18} />
    <path {...O} fill={ART.brownDark} d="M42 38 Q42 22 60 22 Q78 22 78 38 Q70 30 60 32 Q50 30 42 38 Z" />
    <path fill="none" stroke={ART.coral} strokeWidth={3.5} strokeLinecap="round" d="M46 29 Q60 20 74 29" />
    <Eye x={53} y={42} r={3} />
    <Eye x={67} y={42} r={3} />
    <Cheek x={48} y={49} r={3.5} />
    <Cheek x={72} y={49} r={3.5} />
    <path {...L} strokeWidth={2.2} d="M56 50 Q60 53 64 50" />
  </>,
);

const branka = art(
  <>
    <Shadow rx={52} />
    <ellipse {...O} fill={ART.leaf} cx={60} cy={100} rx={52} ry={8} />
    <path {...O} fill={ART.white} opacity={0.5} d="M22 36 L32 28 L88 28 L98 36 L98 98 L22 98 Z" />
    <path fill="none" stroke={ART.greyDark} strokeWidth={1.6} d={grid(20, 34, 100, 98, 8)} />
    <path fill="none" stroke={ART.greyDark} strokeWidth={2} strokeLinecap="round" d="M20 34 L32 26 L88 26 L100 34 M32 26 L36 94 M88 26 L84 94" />
    <Tube d="M20 98 L20 34 L100 34 L100 98" w={6} color={ART.white} />
  </>,
);

const hvezda = art(
  <>
    <Shadow rx={30} />
    <polygon {...O} fill={ART.sun} points={starPoints(60, 58, 46, 21)} />
    <Eye x={52} y={58} />
    <Eye x={68} y={58} />
    <Cheek x={46} y={66} />
    <Cheek x={74} y={66} />
    <path {...L} strokeWidth={2.5} d="M55 66 Q60 70 65 66" />
    <Shine d="M50 32 L56 20" />
  </>,
);

const strom = art(
  <>
    <Shadow rx={34} />
    <path {...O} fill={ART.brown} d="M52 104 Q56 90 55 64 L65 64 Q64 90 68 104 Z" />
    <circle {...O} fill={ART.leaf} cx={40} cy={52} r={20} />
    <circle {...O} fill={ART.leaf} cx={80} cy={52} r={20} />
    <circle {...O} fill={ART.leaf} cx={60} cy={34} r={24} />
    <circle {...O} fill={ART.leaf} cx={60} cy={60} r={18} />
    <circle fill={ART.leaf} cx={40} cy={52} r={17.5} />
    <circle fill={ART.leaf} cx={80} cy={52} r={17.5} />
    <circle fill={ART.leaf} cx={60} cy={34} r={21.5} />
    <circle fill={ART.leaf} cx={60} cy={60} r={15.5} />
    <path fill="none" stroke={ART.brownDark} strokeWidth={2.5} strokeLinecap="round" d="M60 78 L60 92" />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={44} cy={48} r={4.5} />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={72} cy={36} r={4.5} />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={80} cy={58} r={4.5} />
    <Shine d="M42 26 Q48 18 58 16" />
  </>,
);

const vlak = art(
  <>
    <Shadow rx={48} />
    <circle {...O} fill={ART.white} cx={86} cy={20} r={6} />
    <circle {...O} fill={ART.white} cx={98} cy={12} r={5} />
    <circle {...O} fill={ART.white} cx={108} cy={8} r={3.5} />
    <rect {...O} fill={ART.greyDark} x={78} y={34} width={12} height={22} rx={2} />
    <rect {...O} fill={ART.ink} x={75} y={28} width={18} height={8} rx={3} />
    <rect {...O} fill={ART.sky} x={46} y={54} width={52} height={32} rx={8} />
    <rect {...O} fill={ART.coral} x={14} y={40} width={36} height={46} rx={4} />
    <rect {...O} fill={ART.coralDark} x={10} y={34} width={44} height={9} rx={3} />
    <rect {...O} fill={ART.cream} x={22} y={50} width={20} height={16} rx={3} />
    <circle {...O} strokeWidth={2.5} fill={ART.sun} cx={100} cy={68} r={4} />
    <path {...O} fill={ART.greyDark} d="M98 80 L110 96 L98 96 Z" />
    <rect {...O} fill={ART.greyDark} x={12} y={84} width={88} height={6} rx={3} />
    <circle {...O} fill={ART.ink} cx={28} cy={94} r={10} />
    <circle {...O} fill={ART.ink} cx={56} cy={96} r={8} />
    <circle {...O} fill={ART.ink} cx={82} cy={96} r={8} />
    <circle fill={ART.grey} cx={28} cy={94} r={4} />
    <circle fill={ART.grey} cx={56} cy={96} r={3} />
    <circle fill={ART.grey} cx={82} cy={96} r={3} />
    <Shine d="M54 62 L86 62" />
  </>,
);

export const WORD_ART: Record<string, ArtComponent> = {
  pes,
  les,
  nos,
  kos,
  dum,
  mic,
  lev,
  drak,
  kolo,
  voda,
  ruka,
  lama,
  sova,
  koza,
  ryba,
  pila,
  bota,
  vosa,
  hora,
  vila,
  auto,
  saty,
  malina,
  koleno,
  lopata,
  koruna,
  raketa,
  zirafa,
  dinosaurus,
  kopec,
  konik,
  motyl,
  banan,
  mesic,
  kocka,
  panenka,
  branka,
  hvezda,
  strom,
  vlak,
};
