import type { ReactNode } from "react";
import { ART, type ArtComponent } from "./types";

/** Shared drawing helpers for the illustration sets (words, items). */

/** Standard ink outline. Spread onto any filled shape: `<path {...O} fill={ART.sun} d="…" />`. */
export const O = {
  stroke: ART.ink,
  strokeWidth: 3,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

/** Ink line without fill. */
export const L = { ...O, fill: "none" } as const;

/** Wraps static SVG content into an accessible 120×120 illustration component. */
export function art(body: ReactNode): ArtComponent {
  const Art: ArtComponent = ({ className, title }) => (
    <svg
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {body}
    </svg>
  );
  return Art;
}

/** Soft ground shadow under the object. */
export function Shadow({ rx = 34, cy = 108 }: { rx?: number; cy?: number }) {
  return <ellipse cx={60} cy={cy} rx={rx} ry={5} fill={ART.shadow} />;
}

/** Friendly eye: ink dot with a white shine. */
export function Eye({ x, y, r = 3.6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={ART.ink} />
      <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.38} fill={ART.white} />
    </g>
  );
}

/** Pink cheek blush. */
export function Cheek({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return <ellipse cx={x} cy={y} rx={r} ry={r * 0.65} fill={ART.pink} opacity={0.85} />;
}

/** Soft white highlight. */
export function Shine({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={ART.white} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />;
}

/** Thick outlined tube along a path (legs, necks, handles, posts). */
export function Tube({ d, w, color }: { d: string; w: number; color: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={ART.ink} strokeWidth={w + 6} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
}

/**
 * Vertical band of an axis-aligned ellipse between x1 and x2 (x1 < x2), following the
 * ellipse edge exactly. Used for stripes that must stay inside a body.
 */
export function band(cx: number, cy: number, rx: number, ry: number, x1: number, x2: number): string {
  const h = (x: number) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  const f = (n: number) => n.toFixed(2);
  return [
    `M${f(x1)} ${f(cy - h(x1))}`,
    `A${rx} ${ry} 0 0 1 ${f(x2)} ${f(cy - h(x2))}`,
    `L${f(x2)} ${f(cy + h(x2))}`,
    `A${rx} ${ry} 0 0 1 ${f(x1)} ${f(cy + h(x1))}`,
    "Z",
  ].join(" ");
}

/** Regular star polygon points around (cx, cy). */
export function starPoints(cx: number, cy: number, outer: number, inner: number, n = 5): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}
