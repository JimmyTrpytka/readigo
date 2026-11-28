import { ART, type ArtComponent } from "./types";
import { WEARABLE_ART } from "./wearables";
import { Cheek, Eye, L, O, Shadow, Shine, Tube, art } from "./kit";

/* ---------- helpers ---------- */

const f = (n: number) => n.toFixed(2);

/** Isometric-ish toy block with a symbol on the front face. */
function Block({ x, y, s, color, symbol }: { x: number; y: number; s: number; color: string; symbol: "dot" | "tri" | "heart" }) {
  const d = s * 0.3;
  const cx = x + s / 2;
  const cy = y + s / 2;
  return (
    <g>
      <path {...O} fill={color} d={`M${x} ${y} L${x + d} ${y - d} L${x + s + d} ${y - d} L${x + s} ${y} Z`} />
      <path fill={ART.white} opacity={0.35} d={`M${x} ${y} L${x + d} ${y - d} L${x + s + d} ${y - d} L${x + s} ${y} Z`} />
      <path {...O} fill={color} d={`M${x + s} ${y} L${x + s + d} ${y - d} L${x + s + d} ${y + s - d} L${x + s} ${y + s} Z`} />
      <path fill={ART.ink} opacity={0.15} d={`M${x + s} ${y} L${x + s + d} ${y - d} L${x + s + d} ${y + s - d} L${x + s} ${y + s} Z`} />
      <rect {...O} fill={color} x={x} y={y} width={s} height={s} rx={3} />
      {symbol === "dot" && <circle {...O} strokeWidth={2.5} fill={ART.white} cx={cx} cy={cy} r={s * 0.22} />}
      {symbol === "tri" && (
        <path
          {...O}
          strokeWidth={2.5}
          fill={ART.white}
          d={`M${cx} ${cy - s * 0.24} L${cx + s * 0.25} ${cy + s * 0.2} L${cx - s * 0.25} ${cy + s * 0.2} Z`}
        />
      )}
      {symbol === "heart" && (
        <path
          {...O}
          strokeWidth={2.5}
          fill={ART.white}
          d={`M${cx} ${cy + s * 0.22} Q${cx - s * 0.3} ${cy} ${cx - s * 0.22} ${cy - s * 0.14} Q${cx - s * 0.12} ${cy - s * 0.28} ${cx} ${cy - s * 0.1} Q${cx + s * 0.12} ${cy - s * 0.28} ${cx + s * 0.22} ${cy - s * 0.14} Q${cx + s * 0.3} ${cy} ${cx} ${cy + s * 0.22} Z`}
        />
      )}
    </g>
  );
}

/** Five-petal flower head. */
function Flower({ x, y, color, r = 6 }: { x: number; y: number; color: string; r?: number }) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return <circle key={i} {...O} strokeWidth={2.5} fill={color} cx={x + r * 1.15 * Math.cos(a)} cy={y + r * 1.15 * Math.sin(a)} r={r} />;
      })}
      <circle {...O} strokeWidth={2.5} fill={ART.sun} cx={x} cy={y} r={r * 0.8} />
    </g>
  );
}

/** Leaf shape pointing up from (0,0), length l, half-width w; place with transform. */
const leafPath = (l: number, w: number) => `M0 0 Q${w} ${-l / 2} 0 ${-l} Q${-w} ${-l / 2} 0 0 Z`;

/** Bunting flags hanging along a quadratic curve. */
const GARLAND = (() => {
  const P0 = [8, 26];
  const P1 = [60, 66];
  const P2 = [112, 26];
  const at = (t: number) => {
    const u = 1 - t;
    return [
      u * u * (P0[0] ?? 0) + 2 * u * t * (P1[0] ?? 0) + t * t * (P2[0] ?? 0),
      u * u * (P0[1] ?? 0) + 2 * u * t * (P1[1] ?? 0) + t * t * (P2[1] ?? 0),
    ] as const;
  };
  const colors = [ART.coral, ART.sun, ART.sky, ART.leaf, ART.lavender, ART.pink];
  return [0.12, 0.27, 0.42, 0.58, 0.73, 0.88].map((t, i) => {
    const [ax, ay] = at(t - 0.06);
    const [bx, by] = at(t + 0.06);
    const [mx, my] = at(t);
    return { d: `M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} L${f(mx)} ${f(my + 24)} Z`, color: colors[i % colors.length] ?? ART.coral };
  });
})();

const CLOCK_TICKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const big = i % 3 === 0;
  const r1 = big ? 24 : 26;
  return `M${f(60 + r1 * Math.sin(a))} ${f(60 - r1 * Math.cos(a))} L${f(60 + 29 * Math.sin(a))} ${f(60 - 29 * Math.cos(a))}`;
}).join(" ");

/* Books on a shelf: [x, width, height, color] per row. */
const BOOK_ROWS: [number, [number, number, number, string][]][] = [
  [44, [[30, 8, 20, ART.coral], [38, 7, 16, ART.sun], [45, 9, 22, ART.sky], [54, 7, 18, ART.leaf], [70, 8, 20, ART.lavender], [78, 9, 16, ART.coralDark]]],
  [72, [[30, 9, 22, ART.teal], [39, 7, 18, ART.pink], [46, 8, 20, ART.sunDark], [60, 8, 22, ART.skyDark], [68, 7, 16, ART.leaf], [75, 9, 20, ART.coral]]],
  [100, [[30, 8, 20, ART.lavenderDark], [38, 9, 22, ART.sun], [47, 7, 18, ART.coral], [54, 8, 20, ART.sky], [72, 9, 22, ART.leafDark], [81, 8, 18, ART.pink]]],
];

/* ---------- the pictures ---------- */

const carrot = art(
  <>
    <Shadow rx={34} />
    <g transform="rotate(35 60 62)">
      <ellipse {...O} fill={ART.leafDark} cx={51} cy={18} rx={5} ry={13} transform="rotate(-25 51 18)" />
      <ellipse {...O} fill={ART.leaf} cx={69} cy={18} rx={5} ry={13} transform="rotate(25 69 18)" />
      <ellipse {...O} fill={ART.leaf} cx={60} cy={14} rx={5} ry={14} />
      <path {...O} fill={ART.sunDark} d="M42 34 Q60 24 78 34 Q78 54 64 98 Q60 106 56 98 Q42 54 42 34 Z" />
      <path fill="none" stroke={ART.coralDark} strokeWidth={2.5} strokeLinecap="round" d="M48 48 L55 48 M64 60 L71 60 M52 74 L58 74 M62 86 L66 86" />
      <Shine d="M50 38 Q50 56 54 70" />
    </g>
  </>,
);

const cookie = art(
  <>
    <Shadow rx={34} />
    <circle {...O} fill={ART.sand} cx={60} cy={62} r={40} />
    <circle fill="none" stroke={ART.sunDark} strokeWidth={3} opacity={0.6} cx={60} cy={62} r={34} />
    <g fill={ART.brownDark}>
      <path d="M44 42 l6 -2 l2 6 l-6 2 Z" />
      <path d="M70 40 l7 1 l-1 6 l-6 -1 Z" />
      <path d="M38 66 l6 -1 l1 6 l-6 1 Z" />
      <path d="M60 60 l7 -2 l2 6 l-7 2 Z" />
      <path d="M78 66 l6 1 l-1 6 l-6 -1 Z" />
      <path d="M50 82 l6 -2 l2 6 l-6 2 Z" />
      <path d="M70 84 l5 -1 l1 5 l-5 1 Z" />
    </g>
    <Shine d="M30 50 Q34 36 46 28" />
    <circle fill={ART.sand} stroke={ART.ink} strokeWidth={2} cx={98} cy={102} r={3} />
    <circle fill={ART.sand} stroke={ART.ink} strokeWidth={2} cx={22} cy={104} r={2.5} />
  </>,
);

const milk = art(
  <>
    <Shadow rx={30} />
    <path {...O} fill={ART.white} d="M48 22 L72 22 L72 34 Q86 42 86 58 L86 98 Q86 104 80 104 L40 104 Q34 104 34 98 L34 58 Q34 42 48 34 Z" />
    <rect fill={ART.sky} x={34} y={62} width={52} height={26} />
    <path {...L} d="M48 22 L72 22 L72 34 Q86 42 86 58 L86 98 Q86 104 80 104 L40 104 Q34 104 34 98 L34 58 Q34 42 48 34 Z" />
    <path {...L} strokeWidth={2.5} d="M34 62 L86 62 M34 88 L86 88" />
    <path {...O} strokeWidth={2.5} fill={ART.white} d="M60 66 Q68 76 68 79 A8 8 0 0 1 52 79 Q52 76 60 66 Z" />
    <rect {...O} fill={ART.skyDark} x={45} y={12} width={30} height={12} rx={4} />
    <Shine d="M42 50 Q44 44 50 40 M40 94 L40 96" />
  </>,
);

const strawberry = art(
  <>
    <Shadow rx={28} />
    <path {...O} fill={ART.coral} d="M60 104 Q30 90 28 58 Q28 38 46 36 Q54 36 60 40 Q66 36 74 36 Q92 38 92 58 Q90 90 60 104 Z" />
    <g fill={ART.sun}>
      {[
        [44, 54], [60, 52], [76, 54], [38, 68], [52, 66], [68, 66], [82, 68], [46, 80], [60, 78], [74, 80], [54, 92], [66, 92],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={1.8} ry={2.8} />
      ))}
    </g>
    <path {...O} fill={ART.leaf} d="M60 42 L44 36 L52 33 L46 24 L58 31 L60 22 L62 31 L74 24 L68 33 L76 36 Z" />
    <Tube d="M60 26 Q60 16 66 12" w={3} color={ART.leafDark} />
    <Shine d="M36 58 Q36 70 42 80" />
  </>,
);

const pancake = art(
  <>
    <ellipse {...O} fill={ART.white} cx={60} cy={98} rx={48} ry={10} />
    <ellipse fill={ART.grey} opacity={0.5} cx={60} cy={98} rx={36} ry={6} />
    <rect {...O} fill={ART.sand} x={22} y={80} width={76} height={14} rx={7} />
    <rect {...O} fill={ART.sand} x={24} y={68} width={72} height={14} rx={7} />
    <rect {...O} fill={ART.sand} x={20} y={56} width={78} height={14} rx={7} />
    <rect {...O} fill={ART.sand} x={24} y={44} width={72} height={14} rx={7} />
    <path fill="none" stroke={ART.sunDark} strokeWidth={2.5} strokeLinecap="round" opacity={0.8} d="M30 64 L48 64 M70 76 L88 76 M30 88 L44 88" />
    <path {...O} fill={ART.sunDark} d="M32 46 Q60 40 88 46 Q92 50 88 54 L88 62 Q86 66 84 62 L84 56 Q70 58 64 56 L64 68 Q62 72 60 68 L60 56 Q46 56 40 54 L40 60 Q38 64 36 60 L36 54 Q30 50 32 46 Z" />
    <rect {...O} fill={ART.sun} x={52} y={30} width={18} height={14} rx={3} />
    <path fill={ART.white} opacity={0.6} d="M55 33 L62 33 L62 36 L55 36 Z" />
  </>,
);

const cake = art(
  <>
    <ellipse {...O} fill={ART.white} cx={60} cy={100} rx={44} ry={7} />
    <rect {...O} fill={ART.brown} x={24} y={60} width={72} height={38} rx={8} />
    <rect fill={ART.cream} x={26} y={80} width={68} height={5} />
    <path
      {...O}
      fill={ART.pink}
      d="M24 72 L24 66 Q24 58 32 58 L88 58 Q96 58 96 66 L96 72 Q93 78 90 72 Q86 66 82 74 Q78 82 74 74 Q70 66 66 72 Q62 78 58 72 Q54 66 50 74 Q46 82 42 74 Q38 66 34 72 Q30 78 27 74 Z"
    />
    <rect {...O} fill={ART.sky} x={56} y={34} width={8} height={24} rx={2} />
    <path fill="none" stroke={ART.white} strokeWidth={2.5} d="M56 42 L64 38 M56 50 L64 46" />
    <path {...O} strokeWidth={2.5} fill={ART.sun} d="M60 16 Q68 26 64 30 Q60 33 56 30 Q52 26 60 16 Z" />
    <path fill={ART.coral} d="M60 23 Q63 27 61.5 29 Q60 30 58.5 29 Q57 27 60 23 Z" />
    <circle {...O} strokeWidth={2.5} fill={ART.coralDark} cx={36} cy={56} r={4.5} />
    <circle {...O} strokeWidth={2.5} fill={ART.coralDark} cx={84} cy={56} r={4.5} />
    <g strokeWidth={3} strokeLinecap="round" fill="none">
      <path stroke={ART.sun} d="M34 90 L38 88" />
      <path stroke={ART.sky} d="M50 92 L54 90" />
      <path stroke={ART.leaf} d="M68 90 L72 92" />
      <path stroke={ART.pink} d="M84 90 L88 88" />
    </g>
    <Shine d="M30 64 L42 62" />
  </>,
);

const ball = art(
  <>
    <Shadow rx={32} />
    <circle {...O} fill={ART.white} cx={60} cy={62} r={40} />
    <path fill={ART.coral} d="M60 22 A40 40 0 0 0 60 102 A22 40 0 0 1 60 22 Z" />
    <path fill={ART.sun} d="M60 22 A9 40 0 0 0 60 102 A9 40 0 0 0 60 22 Z" />
    <path fill={ART.sky} d="M60 22 A40 40 0 0 1 60 102 A22 40 0 0 0 60 22 Z" />
    <path fill="none" stroke={ART.ink} strokeWidth={2} d="M60 22 A22 40 0 0 0 60 102 M60 22 A9 40 0 0 0 60 102 M60 22 A9 40 0 0 1 60 102 M60 22 A22 40 0 0 1 60 102" />
    <circle {...L} cx={60} cy={62} r={40} />
    <ellipse {...O} strokeWidth={2.5} fill={ART.white} cx={60} cy={23} rx={6} ry={3} />
    <Shine d="M30 48 Q34 38 42 32" />
  </>,
);

const blocks = art(
  <>
    <Shadow rx={44} />
    <Block x={14} y={68} s={34} color={ART.coral} symbol="dot" />
    <Block x={60} y={68} s={34} color={ART.sky} symbol="tri" />
    <Block x={37} y={24} s={34} color={ART.sun} symbol="heart" />
  </>,
);

const teddy = art(
  <>
    <Shadow rx={34} />
    <circle {...O} fill={ART.brown} cx={40} cy={26} r={10} />
    <circle {...O} fill={ART.brown} cx={80} cy={26} r={10} />
    <circle fill={ART.sand} cx={40} cy={26} r={5} />
    <circle fill={ART.sand} cx={80} cy={26} r={5} />
    <ellipse {...O} fill={ART.brown} cx={60} cy={80} rx={25} ry={23} />
    <ellipse fill={ART.sand} cx={60} cy={84} rx={14} ry={14} />
    <ellipse {...O} fill={ART.brown} cx={34} cy={76} rx={8} ry={14} transform="rotate(25 34 76)" />
    <ellipse {...O} fill={ART.brown} cx={86} cy={76} rx={8} ry={14} transform="rotate(-25 86 76)" />
    <ellipse {...O} fill={ART.brown} cx={42} cy={98} rx={12} ry={9} />
    <ellipse {...O} fill={ART.brown} cx={78} cy={98} rx={12} ry={9} />
    <ellipse fill={ART.sand} cx={42} cy={99} rx={6} ry={5} />
    <ellipse fill={ART.sand} cx={78} cy={99} rx={6} ry={5} />
    <circle {...O} fill={ART.brown} cx={60} cy={44} r={22} />
    <ellipse {...O} fill={ART.sand} cx={60} cy={53} rx={10} ry={8} />
    <ellipse fill={ART.ink} cx={60} cy={49} rx={4} ry={3} />
    <path {...L} strokeWidth={2.5} d="M60 52 L60 55 M55 56 Q60 60 65 56" />
    <Eye x={51} y={40} />
    <Eye x={69} y={40} />
    <Cheek x={45} y={50} />
    <Cheek x={75} y={50} />
    <path {...O} strokeWidth={2.5} fill={ART.coral} d="M60 66 L48 60 L48 72 Z M60 66 L72 60 L72 72 Z" />
    <circle {...O} strokeWidth={2.5} fill={ART.coral} cx={60} cy={66} r={3.5} />
    <Shine d="M44 30 Q50 24 58 23" />
  </>,
);

const kite = art(
  <>
    <Shadow rx={22} cy={110} />
    <path {...L} strokeWidth={2.5} d="M60 82 Q48 90 58 96 Q68 102 56 110" />
    <path {...O} strokeWidth={2.5} fill={ART.coral} d="M53 90 L46 86 L46 94 Z M53 90 L60 86 L60 94 Z" />
    <path {...O} strokeWidth={2.5} fill={ART.leaf} d="M62 102 L55 98 L55 106 Z M62 102 L69 98 L69 106 Z" />
    <path fill={ART.coral} d="M60 10 L60 42 L30 42 Z" />
    <path fill={ART.sun} d="M60 10 L90 42 L60 42 Z" />
    <path fill={ART.sky} d="M90 42 L60 82 L60 42 Z" />
    <path fill={ART.lavender} d="M30 42 L60 42 L60 82 Z" />
    <path fill="none" stroke={ART.brownDark} strokeWidth={2.5} strokeLinecap="round" d="M60 12 L60 80 M32 42 L88 42" />
    <path {...L} d="M60 10 L90 42 L60 82 L30 42 Z" />
    <Shine d="M46 30 L56 20" />
  </>,
);

const painting = art(
  <>
    <Shadow rx={34} />
    <path {...L} strokeWidth={2.5} d="M38 24 L60 10 L82 24" />
    <circle {...O} strokeWidth={2.5} fill={ART.greyDark} cx={60} cy={10} r={3} />
    <rect {...O} fill={ART.sunDark} x={16} y={22} width={88} height={74} rx={5} />
    <rect {...O} fill={ART.sky} x={26} y={32} width={68} height={54} rx={2} />
    <circle {...O} strokeWidth={2.5} fill={ART.sun} cx={78} cy={46} r={7} />
    <path {...O} strokeWidth={2.5} fill={ART.white} d="M34 50 Q34 44 40 44 Q42 39 48 41 Q54 41 54 46 Q54 50 50 50 Z" />
    <path {...O} strokeWidth={2.5} fill={ART.leafDark} d="M26 74 Q44 56 64 72 L64 86 L26 86 Z" />
    <path {...O} strokeWidth={2.5} fill={ART.leaf} d="M46 86 Q64 60 94 70 L94 86 Z" />
    <Shine d="M22 88 L22 30" />
  </>,
);

const garland = art(
  <>
    <Shadow rx={30} />
    <path {...L} d="M8 26 Q60 66 112 26" />
    {GARLAND.map((g) => (
      <path key={g.d} {...O} strokeWidth={2.5} fill={g.color} d={g.d} />
    ))}
    <circle {...O} fill={ART.brown} cx={8} cy={26} r={4} />
    <circle {...O} fill={ART.brown} cx={112} cy={26} r={4} />
    <path fill="none" stroke={ART.sun} strokeWidth={3} strokeLinecap="round" d="M26 80 L26 88 M22 84 L30 84 M94 78 L94 86 M90 82 L98 82 M60 92 L60 98 M57 95 L63 95" />
  </>,
);

const clock = art(
  <>
    <Shadow rx={30} />
    <circle {...O} fill={ART.coral} cx={60} cy={60} r={42} />
    <circle {...O} fill={ART.cream} cx={60} cy={60} r={33} />
    <path fill="none" stroke={ART.ink} strokeWidth={3} strokeLinecap="round" d={CLOCK_TICKS} />
    <Tube d="M60 60 L46 50" w={2} color={ART.ink} />
    <path fill="none" stroke={ART.ink} strokeWidth={3.5} strokeLinecap="round" d="M60 60 L60 36" />
    <circle {...O} strokeWidth={2.5} fill={ART.sun} cx={60} cy={60} r={4} />
    <Shine d="M28 42 Q34 28 48 22" />
  </>,
);

const plant = art(
  <>
    <Shadow rx={30} />
    <path fill="none" stroke={ART.leafDark} strokeWidth={3} strokeLinecap="round" d="M60 70 Q58 50 38 34 M60 70 Q62 46 82 32 M60 70 L60 22 M60 70 Q50 60 30 58 M60 70 Q72 60 92 56" />
    <path {...O} fill={ART.leaf} d={leafPath(26, 11)} transform="translate(38 46) rotate(-50)" />
    <path {...O} fill={ART.leafDark} d={leafPath(26, 11)} transform="translate(82 44) rotate(50)" />
    <path {...O} fill={ART.leaf} d={leafPath(28, 12)} transform="translate(60 40) rotate(0)" />
    <path {...O} fill={ART.leafDark} d={leafPath(22, 10)} transform="translate(40 62) rotate(-80)" />
    <path {...O} fill={ART.leaf} d={leafPath(22, 10)} transform="translate(82 60) rotate(80)" />
    <path fill="none" stroke={ART.white} strokeWidth={2} strokeLinecap="round" opacity={0.6} d="M60 38 L60 20" />
    <path {...O} fill={ART.coral} d="M38 74 L82 74 L76 104 L44 104 Z" />
    <rect {...O} fill={ART.coralDark} x={34} y={68} width={52} height={11} rx={4} />
    <Shine d="M44 84 L46 98" />
  </>,
);

const rug = art(
  <>
    <ellipse fill={ART.shadow} cx={60} cy={84} rx={54} ry={20} />
    <path fill="none" stroke={ART.ink} strokeWidth={2.5} strokeLinecap="round" d="M8 78 L2 78 M8 84 L1 84 M8 90 L2 90 M112 78 L118 78 M112 84 L119 84 M112 90 L118 90" />
    <ellipse {...O} fill={ART.lavender} cx={60} cy={82} rx={52} ry={18} />
    <ellipse fill="none" stroke={ART.sun} strokeWidth={3} strokeDasharray="1 7" strokeLinecap="round" cx={60} cy={82} rx={44} ry={14} />
    <ellipse {...O} strokeWidth={2.5} fill={ART.pink} cx={60} cy={82} rx={32} ry={9.5} />
    <ellipse {...O} strokeWidth={2.5} fill={ART.coral} cx={60} cy={82} rx={14} ry={4} />
    <path fill="none" stroke={ART.white} strokeWidth={3} strokeLinecap="round" opacity={0.5} d="M22 74 Q36 67 52 66" />
  </>,
);

const armchair = art(
  <>
    <Shadow rx={44} />
    <rect {...O} fill={ART.brownDark} x={26} y={94} width={7} height={11} rx={2} />
    <rect {...O} fill={ART.brownDark} x={87} y={94} width={7} height={11} rx={2} />
    <rect {...O} fill={ART.coral} x={28} y={18} width={64} height={60} rx={18} />
    <circle fill={ART.coralDark} cx={48} cy={40} r={2.5} />
    <circle fill={ART.coralDark} cx={72} cy={40} r={2.5} />
    <circle fill={ART.coralDark} cx={60} cy={54} r={2.5} />
    <rect {...O} fill={ART.coral} x={24} y={74} width={72} height={22} rx={7} />
    <rect {...O} fill={ART.sun} x={32} y={64} width={56} height={16} rx={7} />
    <rect {...O} fill={ART.coralDark} x={12} y={52} width={22} height={46} rx={10} />
    <rect {...O} fill={ART.coralDark} x={86} y={52} width={22} height={46} rx={10} />
    <Shine d="M38 26 L56 24" />
    <Shine d="M18 60 L18 72" />
  </>,
);

const bed = art(
  <>
    <Shadow rx={50} />
    <rect {...O} fill={ART.brownDark} x={16} y={92} width={7} height={12} rx={2} />
    <rect {...O} fill={ART.brownDark} x={98} y={92} width={7} height={12} rx={2} />
    <path {...O} fill={ART.brown} d="M10 96 L10 40 Q10 28 22 28 Q34 28 34 40 L34 96 Z" />
    <rect {...O} fill={ART.brown} x={96} y={56} width={14} height={40} rx={6} />
    <rect {...O} fill={ART.brownDark} x={18} y={80} width={86} height={14} rx={4} />
    <rect {...O} fill={ART.white} x={26} y={62} width={76} height={20} rx={6} />
    <ellipse {...O} fill={ART.white} cx={44} cy={58} rx={14} ry={8} />
    <path {...O} fill={ART.sky} d="M58 56 L98 56 Q104 56 104 62 L104 86 Q80 92 56 86 Q52 70 58 56 Z" />
    <g fill={ART.white} opacity={0.8}>
      <circle cx={70} cy={66} r={2.5} />
      <circle cx={86} cy={64} r={2.5} />
      <circle cx={78} cy={78} r={2.5} />
      <circle cx={94} cy={78} r={2.5} />
      <circle cx={64} cy={80} r={2.5} />
    </g>
    <Shine d="M16 40 Q16 34 20 32" />
  </>,
);

const bookshelf = art(
  <>
    <Shadow rx={40} />
    <rect {...O} fill={ART.brown} x={22} y={14} width={76} height={94} rx={4} />
    <rect fill={ART.brownDark} x={28} y={20} width={64} height={82} rx={2} />
    {BOOK_ROWS.map(([base, books]) =>
      books.map(([x, w, h, c]) => (
        <g key={`${base}-${x}`}>
          <rect {...O} strokeWidth={2.5} fill={c} x={x} y={base - h} width={w} height={h} rx={1.5} />
          <path fill="none" stroke={ART.white} strokeWidth={2} opacity={0.7} d={`M${x + 2} ${base - h + 5} L${x + w - 2} ${base - h + 5}`} />
        </g>
      )),
    )}
    <path {...O} strokeWidth={2.5} fill={ART.coral} d="M64 44 L62 26 L69 25 L71 44 Z" />
    <path {...O} strokeWidth={2.5} fill={ART.lavender} d="M54 72 L60 54 L66 56 L60 72 Z" />
    <circle {...O} strokeWidth={2.5} fill={ART.sky} cx={70} cy={94} r={5} />
    <rect {...O} fill={ART.brown} x={24} y={44} width={72} height={5} rx={2} />
    <rect {...O} fill={ART.brown} x={24} y={72} width={72} height={5} rx={2} />
    <rect {...O} fill={ART.brown} x={24} y={100} width={72} height={5} rx={2} />
  </>,
);

const flowers = art(
  <>
    <Shadow rx={48} />
    <path fill="none" stroke={ART.leafDark} strokeWidth={3} strokeLinecap="round" d="M30 92 L30 58 M50 92 L50 38 M72 92 L72 50 M92 92 L92 64" />
    <path {...O} strokeWidth={2.5} fill={ART.leaf} d={leafPath(16, 6)} transform="translate(50 80) rotate(-50)" />
    <path {...O} strokeWidth={2.5} fill={ART.leaf} d={leafPath(16, 6)} transform="translate(72 78) rotate(50)" />
    <path {...O} strokeWidth={2.5} fill={ART.leaf} d={leafPath(14, 5)} transform="translate(30 82) rotate(45)" />
    <Flower x={30} y={56} color={ART.coral} r={6} />
    <Flower x={50} y={36} color={ART.lavender} r={7} />
    <Flower x={72} y={48} color={ART.pink} r={6.5} />
    <path {...O} strokeWidth={2.5} fill={ART.sun} d="M84 64 L84 54 L88 58 L92 52 L96 58 L100 54 L100 64 Q92 70 84 64 Z" />
    <path {...O} fill={ART.brown} d="M8 104 Q10 88 30 88 L90 88 Q110 88 112 104 Z" />
    <path fill="none" stroke={ART.brownDark} strokeWidth={2.5} strokeLinecap="round" d="M28 96 L34 96 M58 98 L64 98 M86 96 L92 96" />
  </>,
);

const fountain = art(
  <>
    <Shadow rx={50} />
    <path fill="none" stroke={ART.skyDark} strokeWidth={3} strokeLinecap="round" d="M58 28 Q46 14 36 44 M62 28 Q74 14 84 44 M34 52 Q22 58 22 76 M86 52 Q98 58 98 76" />
    <path {...O} strokeWidth={2.5} fill={ART.sky} d="M60 14 Q66 22 64 28 Q60 32 56 28 Q54 22 60 14 Z" />
    <rect {...O} fill={ART.grey} x={54} y={50} width={12} height={34} rx={2} />
    <path {...O} fill={ART.grey} d="M32 44 L88 44 Q84 60 60 60 Q36 60 32 44 Z" />
    <ellipse {...O} strokeWidth={2.5} fill={ART.sky} cx={60} cy={45} rx={24} ry={3.5} />
    <rect {...O} fill={ART.sky} x={14} y={78} width={92} height={10} rx={4} />
    <path {...O} fill={ART.grey} d="M12 84 L108 84 L100 104 L20 104 Z" />
    <path fill="none" stroke={ART.greyDark} strokeWidth={2.5} strokeLinecap="round" d="M32 94 L44 94 M58 96 L66 96 M78 94 L90 94" />
    <circle fill={ART.sky} stroke={ART.ink} strokeWidth={2} cx={26} cy={70} r={2.5} />
    <circle fill={ART.sky} stroke={ART.ink} strokeWidth={2} cx={96} cy={68} r={2.5} />
    <Shine d="M38 50 Q44 56 52 57" />
  </>,
);

const swing = art(
  <>
    <Shadow rx={50} />
    <path fill="none" stroke={ART.leafDark} strokeWidth={2.5} strokeLinecap="round" d="M14 104 L16 98 L18 104 M100 104 L102 98 L104 104 M56 104 L58 99 L60 104" />
    <Tube d="M14 104 L28 18 L42 104" w={6} color={ART.brown} />
    <Tube d="M78 104 L92 18 L106 104" w={6} color={ART.brown} />
    <Tube d="M22 18 L98 18" w={7} color={ART.brownDark} />
    <path {...L} strokeWidth={2.5} d="M46 22 L46 78 M74 22 L74 78" />
    <rect {...O} fill={ART.coral} x={38} y={76} width={44} height={9} rx={3} />
    <Shine d="M44 79 L60 79" />
  </>,
);

const treehouse = art(
  <>
    <Shadow rx={42} />
    <circle {...O} fill={ART.leaf} cx={30} cy={46} r={20} />
    <circle {...O} fill={ART.leaf} cx={90} cy={46} r={20} />
    <circle {...O} fill={ART.leaf} cx={60} cy={30} r={24} />
    <circle fill={ART.leaf} cx={30} cy={46} r={17.5} />
    <circle fill={ART.leaf} cx={90} cy={46} r={17.5} />
    <circle fill={ART.leaf} cx={60} cy={30} r={21.5} />
    <path {...O} fill={ART.brown} d="M50 104 Q54 96 54 62 L66 62 Q66 96 70 104 Z" />
    <rect {...O} fill={ART.sand} x={38} y={46} width={44} height={26} rx={2} />
    <path fill="none" stroke={ART.brown} strokeWidth={2} d="M38 55 L82 55 M38 64 L82 64" />
    <path {...O} fill={ART.coral} d="M32 48 L60 26 L88 48 Z" />
    <rect {...O} fill={ART.sky} x={47} y={52} width={12} height={12} rx={2} />
    <path {...O} strokeWidth={2.5} fill={ART.brownDark} d="M66 72 L66 54 Q66 50 71 50 Q76 50 76 54 L76 72 Z" />
    <rect {...O} fill={ART.brownDark} x={30} y={70} width={60} height={6} rx={2} />
    <path fill="none" stroke={ART.brownDark} strokeWidth={3} strokeLinecap="round" d="M80 76 L84 104 M92 76 L96 104 M81 84 L93 84 M82 93 L94 93 M83 101 L95 101" />
    <Shine d="M44 18 Q50 12 58 10" />
  </>,
);

const bow = art(
  <>
    <Shadow rx={30} />
    <path {...O} fill={ART.coralDark} d="M56 62 L42 96 L50 92 L54 100 L62 66 Z" />
    <path {...O} fill={ART.coralDark} d="M64 62 L78 96 L70 92 L66 100 L58 66 Z" />
    <path {...O} fill={ART.coral} d="M60 56 Q38 24 20 38 Q10 56 20 74 Q36 86 60 56 Z" />
    <path {...O} fill={ART.coral} d="M60 56 Q82 24 100 38 Q110 56 100 74 Q84 86 60 56 Z" />
    <g fill={ART.white} opacity={0.8}>
      <circle cx={30} cy={48} r={3} />
      <circle cx={38} cy={64} r={3} />
      <circle cx={24} cy={62} r={2.5} />
      <circle cx={90} cy={48} r={3} />
      <circle cx={82} cy={64} r={3} />
      <circle cx={96} cy={62} r={2.5} />
    </g>
    <path fill="none" stroke={ART.coralDark} strokeWidth={2.5} strokeLinecap="round" d="M48 54 Q36 46 28 42 M72 54 Q84 46 92 42" />
    <rect {...O} fill={ART.coralDark} x={51} y={46} width={18} height={20} rx={7} />
    <Shine d="M54 51 L54 56" />
  </>,
);

const scarf = art(
  <>
    <Shadow rx={34} />
    <Tube d="M26 38 Q60 20 94 38" w={14} color={ART.coralDark} />
    <g transform="rotate(4 50 70)">
      <rect {...O} fill={ART.coralDark} x={42} y={46} width={20} height={48} rx={5} />
      <rect fill={ART.sun} opacity={0.8} x={43.5} y={64} width={17} height={6} />
      <rect fill={ART.sun} opacity={0.8} x={43.5} y={80} width={17} height={6} />
      <rect {...L} x={42} y={46} width={20} height={48} rx={5} />
      <path {...L} strokeWidth={2.5} d="M46 94 L46 101 M52 94 L52 101 M58 94 L58 101" />
    </g>
    <Tube d="M26 38 Q60 64 94 38" w={18} color={ART.coral} />
    <g transform="rotate(-4 72 72)">
      <rect {...O} fill={ART.coral} x={62} y={46} width={22} height={54} rx={5} />
      <rect fill={ART.sun} x={63.5} y={64} width={19} height={6} />
      <rect fill={ART.sun} x={63.5} y={80} width={19} height={6} />
      <rect {...L} x={62} y={46} width={22} height={54} rx={5} />
      <path {...L} strokeWidth={2.5} d="M66 100 L66 107 M73 100 L73 107 M80 100 L80 107" />
    </g>
    <Shine d="M34 44 Q44 50 54 52" />
  </>,
);

const hat = art(
  <>
    <Shadow rx={42} />
    <g transform="translate(0 12)">
      <path {...O} fill={ART.lavender} d="M24 76 Q24 30 60 28 Q96 30 96 76 Z" />
      <path fill="none" stroke={ART.lavenderDark} strokeWidth={6} opacity={0.6} d="M30 54 Q60 44 90 54" />
      <rect {...O} fill={ART.lavenderDark} x={18} y={70} width={84} height={20} rx={8} />
      <path fill="none" stroke={ART.ink} strokeWidth={2} strokeLinecap="round" opacity={0.5} d="M30 74 L30 86 M40 74 L40 86 M50 74 L50 86 M60 74 L60 86 M70 74 L70 86 M80 74 L80 86 M90 74 L90 86" />
      <circle {...O} fill={ART.pink} cx={60} cy={22} r={12} />
      <Shine d="M34 56 Q36 42 46 36" />
      <circle fill={ART.white} opacity={0.6} cx={56} cy={18} r={3} />
    </g>
  </>,
);

const glasses = art(
  <>
    <Shadow rx={44} cy={96} />
    <Tube d="M16 56 L6 48" w={4} color={ART.coral} />
    <Tube d="M104 56 L114 48" w={4} color={ART.coral} />
    <circle fill={ART.sky} opacity={0.45} cx={36} cy={62} r={20} />
    <circle fill={ART.sky} opacity={0.45} cx={84} cy={62} r={20} />
    <circle fill="none" stroke={ART.ink} strokeWidth={10} cx={36} cy={62} r={20} />
    <circle fill="none" stroke={ART.ink} strokeWidth={10} cx={84} cy={62} r={20} />
    <circle fill="none" stroke={ART.coral} strokeWidth={5} cx={36} cy={62} r={20} />
    <circle fill="none" stroke={ART.coral} strokeWidth={5} cx={84} cy={62} r={20} />
    <Tube d="M55 58 Q60 52 65 58" w={4} color={ART.coral} />
    <Shine d="M26 58 Q28 50 36 48" />
    <Shine d="M74 58 Q76 50 84 48" />
  </>,
);


/* ---------- nové předměty (druhá vlna obchodu) ---------- */

const apple = art(
  <>
    <Shadow rx={32} />
    <path {...O} fill={ART.coral} d="M60 40 Q40 26 26 42 Q14 60 24 82 Q34 104 50 102 Q56 100 60 98 Q64 100 70 102 Q86 104 96 82 Q106 60 94 42 Q80 26 60 40 Z" />
    <path fill={ART.coralDark} opacity={0.35} d="M70 100 Q86 102 94 84 Q100 70 98 58 Q92 84 70 100 Z" />
    <path {...L} stroke={ART.brownDark} strokeWidth={4} d="M60 42 Q60 30 64 20" />
    <path {...O} fill={ART.leaf} d="M64 26 Q78 12 92 20 Q80 34 64 26 Z" />
    <path fill="none" stroke={ART.leafDark} strokeWidth={2} strokeLinecap="round" d="M68 25 Q78 21 86 21" />
    <Shine d="M34 56 Q36 46 44 42" />
  </>,
);

const watermelon = art(
  <>
    <Shadow rx={44} />
    <path {...O} fill={ART.leafDark} d="M12 44 L108 44 A48 48 0 0 1 12 44 Z" />
    <path fill={ART.leaf} d="M18 44 L102 44 A42 42 0 0 1 18 44 Z" />
    <path {...O} fill={ART.coral} d="M24 44 L96 44 A36 36 0 0 1 24 44 Z" />
    <g fill={ART.ink}>
      <ellipse cx={44} cy={54} rx={2.5} ry={4} />
      <ellipse cx={60} cy={60} rx={2.5} ry={4} />
      <ellipse cx={76} cy={54} rx={2.5} ry={4} />
      <ellipse cx={52} cy={70} rx={2.5} ry={4} />
      <ellipse cx={68} cy={70} rx={2.5} ry={4} />
    </g>
    <path fill="none" stroke={ART.white} strokeWidth={3} strokeLinecap="round" opacity={0.5} d="M30 48 L48 48" />
  </>,
);

const icecream = art(
  <>
    <Shadow rx={20} />
    <path {...O} fill={ART.sand} d="M38 60 L82 60 L62 108 Q60 112 58 108 Z" />
    <path fill="none" stroke={ART.sunDark} strokeWidth={2.5} strokeLinecap="round" d="M44 66 L70 92 M54 64 L76 82 M66 64 L78 72 M76 66 L52 96 M64 64 L46 84 M52 64 L42 72" />
    <circle {...O} fill={ART.pink} cx={46} cy={54} r={16} />
    <circle {...O} fill={ART.cream} cx={74} cy={54} r={16} />
    <circle {...O} fill={ART.lavender} cx={60} cy={36} r={17} />
    <circle {...O} fill={ART.coralDark} cx={62} cy={16} r={6} />
    <path {...L} strokeWidth={2.5} d="M62 10 Q64 4 70 3" />
    <Shine d="M50 32 Q52 26 58 24" />
  </>,
);

const yarn = art(
  <>
    <Shadow rx={34} />
    <path fill="none" stroke={ART.lavenderDark} strokeWidth={4} strokeLinecap="round" d="M88 88 Q100 100 92 106 Q84 110 98 112" />
    <circle {...O} fill={ART.lavender} cx={58} cy={62} r={36} />
    <g fill="none" stroke={ART.lavenderDark} strokeWidth={3} strokeLinecap="round">
      <path d="M30 46 Q58 62 52 96" />
      <path d="M42 32 Q70 50 70 96" />
      <path d="M62 27 Q84 46 86 84" />
      <path d="M24 66 Q50 54 92 50" />
    </g>
    <Shine d="M34 44 Q40 34 50 30" />
  </>,
);

const drum = art(
  <>
    <Shadow rx={38} />
    <path {...O} fill={ART.coral} d="M22 48 L22 88 Q60 108 98 88 L98 48 Z" />
    <path fill="none" stroke={ART.sun} strokeWidth={4} strokeLinejoin="round" d="M24 58 L38 82 L52 60 L66 84 L80 60 L96 80" />
    <path fill="none" stroke={ART.ink} strokeWidth={3} d="M22 88 Q60 108 98 88" />
    <ellipse {...O} fill={ART.cream} cx={60} cy={48} rx={38} ry={13} />
    <ellipse fill="none" stroke={ART.sunDark} strokeWidth={3} cx={60} cy={48} rx={32} ry={9} />
    <Tube d="M30 18 L54 42" w={5} color={ART.brown} />
    <circle {...O} fill={ART.pink} cx={28} cy={16} r={6} />
    <Tube d="M92 14 L72 40" w={5} color={ART.brown} />
    <circle {...O} fill={ART.pink} cx={94} cy={12} r={6} />
  </>,
);

const rocket = art(
  <>
    <Shadow rx={26} />
    <path {...O} fill={ART.sun} d="M50 92 Q60 116 70 92 Z" />
    <path fill={ART.coral} d="M54 92 Q60 108 66 92 Z" />
    <path {...O} fill={ART.coral} d="M44 66 L28 90 L46 86 Z" />
    <path {...O} fill={ART.coral} d="M76 66 L92 90 L74 86 Z" />
    <path {...O} fill={ART.white} d="M60 8 Q84 30 78 88 L42 88 Q36 30 60 8 Z" />
    <path {...O} fill={ART.coral} d="M60 8 Q72 18 76 30 L44 30 Q48 18 60 8 Z" />
    <circle {...O} fill={ART.sky} cx={60} cy={52} r={11} />
    <circle fill={ART.white} opacity={0.7} cx={56} cy={48} r={3} />
    <path {...O} fill={ART.grey} d="M42 88 L78 88 L76 94 L44 94 Z" />
  </>,
);

const bowtie = art(
  <>
    <Shadow rx={36} />
    <path {...O} fill={ART.sky} d="M60 60 L16 36 Q8 60 16 84 Z" />
    <path {...O} fill={ART.sky} d="M60 60 L104 36 Q112 60 104 84 Z" />
    <g fill={ART.white}>
      <circle cx={28} cy={52} r={4} />
      <circle cx={24} cy={70} r={4} />
      <circle cx={40} cy={64} r={3.5} />
      <circle cx={92} cy={52} r={4} />
      <circle cx={96} cy={70} r={4} />
      <circle cx={80} cy={64} r={3.5} />
    </g>
    <rect {...O} fill={ART.skyDark} x={50} y={50} width={20} height={20} rx={6} />
  </>,
);

const sunglasses = art(
  <>
    <Shadow rx={44} cy={96} />
    <Tube d="M16 52 L6 44" w={4} color={ART.ink} />
    <Tube d="M104 52 L114 44" w={4} color={ART.ink} />
    <path {...O} fill={ART.ink} d="M14 48 L56 48 Q56 80 34 80 Q14 80 14 48 Z" />
    <path {...O} fill={ART.ink} d="M64 48 L106 48 Q106 80 86 80 Q64 80 64 48 Z" />
    <Tube d="M54 52 Q60 46 66 52" w={4} color={ART.ink} />
    <path fill="none" stroke={ART.white} strokeWidth={4} strokeLinecap="round" opacity={0.6} d="M22 56 L32 56 M72 56 L82 56" />
    <path fill="none" stroke={ART.sky} strokeWidth={3} strokeLinecap="round" opacity={0.6} d="M24 66 L40 66 M74 66 L90 66" />
  </>,
);

const crown = art(
  <>
    <Shadow rx={40} />
    <path {...O} fill={ART.sun} d="M20 92 L16 38 L40 60 L60 26 L80 60 L104 38 L100 92 Z" />
    <rect {...O} fill={ART.sunDark} x={18} y={86} width={84} height={14} rx={5} />
    <circle {...O} fill={ART.coral} cx={60} cy={70} r={8} />
    <circle {...O} fill={ART.sky} cx={36} cy={74} r={5} />
    <circle {...O} fill={ART.leaf} cx={84} cy={74} r={5} />
    <circle {...O} fill={ART.white} cx={16} cy={36} r={5} />
    <circle {...O} fill={ART.white} cx={60} cy={24} r={5} />
    <circle {...O} fill={ART.white} cx={104} cy={36} r={5} />
    <Shine d="M28 82 L26 56" />
  </>,
);

export const ITEM_ART: Record<string, ArtComponent> = {
  ...WEARABLE_ART,
  carrot,
  cookie,
  milk,
  strawberry,
  pancake,
  cake,
  ball,
  blocks,
  teddy,
  kite,
  painting,
  garland,
  clock,
  plant,
  rug,
  armchair,
  bed,
  bookshelf,
  flowers,
  fountain,
  swing,
  treehouse,
  bow,
  scarf,
  hat,
  glasses,
  apple,
  watermelon,
  icecream,
  yarn,
  drum,
  rocket,
  bowtie,
  sunglasses,
  crown,
};
