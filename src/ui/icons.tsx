import type { JSX } from "react";

/** Vlastní ikony (SVG). Žádná emoji jako hlavní grafika. */
type IconProps = { className?: string; label?: string };

const wrap = (body: JSX.Element, { className, label }: IconProps, viewBox = "0 0 32 32") => (
  <svg
    viewBox={viewBox}
    className={className}
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    fill="none"
    stroke="currentColor"
    strokeWidth={2.6}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {body}
  </svg>
);

export const IconBack = (p: IconProps) => wrap(<path d="M19 7l-9 9 9 9" />, p);
export const IconClose = (p: IconProps) => wrap(<path d="M9 9l14 14M23 9L9 23" />, p);
export const IconCheck = (p: IconProps) => wrap(<path d="M7 17l6 6 12-14" />, p);

export const IconSpeaker = (p: IconProps) =>
  wrap(
    <>
      <path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor" fillOpacity={0.15} />
      <path d="M21 11c2 2.5 2 7.5 0 10M24.5 8c4 4.5 4 11.5 0 16" />
    </>,
    p,
  );

export const IconBulb = (p: IconProps) =>
  wrap(
    <>
      <path d="M16 4a8 8 0 0 0-4.5 14.6c.9.7 1.5 1.7 1.5 2.9V23h6v-1.5c0-1.2.6-2.2 1.5-2.9A8 8 0 0 0 16 4z" fill="#FFC94D" />
      <path d="M13 27h6" />
    </>,
    p,
  );

export const IconHome = (p: IconProps) =>
  wrap(
    <>
      <path d="M5 15L16 6l11 9" />
      <path d="M8 13v13h16V13" fill="currentColor" fillOpacity={0.12} />
      <path d="M14 26v-6h4v6" />
    </>,
    p,
  );

export const IconMap = (p: IconProps) =>
  wrap(
    <>
      <path d="M4 8l7-3 10 3 7-3v19l-7 3-10-3-7 3z" fill="currentColor" fillOpacity={0.12} />
      <path d="M11 5v19M21 8v19" />
    </>,
    p,
  );

export const IconShop = (p: IconProps) =>
  wrap(
    <>
      <path d="M6 11h20l-2 15H8z" fill="currentColor" fillOpacity={0.12} />
      <path d="M11 11a5 5 0 0 1 10 0" />
    </>,
    p,
  );

export const IconBook = (p: IconProps) =>
  wrap(
    <>
      <path d="M16 8c-3-2-7-2-11-1v18c4-1 8-1 11 1 3-2 7-2 11-1V7c-4-1-8-1-11 1z" fill="currentColor" fillOpacity={0.12} />
      <path d="M16 8v18" />
    </>,
    p,
  );

export const IconCards = (p: IconProps) =>
  wrap(
    <>
      <rect x="4" y="8" width="15" height="19" rx="3" transform="rotate(-8 11 17)" fill="currentColor" fillOpacity={0.1} />
      <rect x="13" y="6" width="15" height="19" rx="3" fill="#fff" />
      <path d="M17 13h7M17 18h5" />
    </>,
    p,
  );

export const IconParent = (p: IconProps) =>
  wrap(
    <>
      <circle cx="12" cy="10" r="4" />
      <circle cx="22" cy="13" r="3" />
      <path d="M5 26c0-5 3-8 7-8s7 3 7 8M18 26c0-3 1.5-6 4-6s4 3 4 6" />
    </>,
    p,
  );

export const IconLock = (p: IconProps) =>
  wrap(
    <>
      <rect x="7" y="14" width="18" height="13" rx="3" fill="currentColor" fillOpacity={0.15} />
      <path d="M11 14v-3a5 5 0 0 1 10 0v3" />
    </>,
    p,
  );

export const IconStar = (p: IconProps) =>
  wrap(
    <path
      d="M16 4l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.9-5.7 8.1-1.1z"
      fill="#FFC94D"
      stroke="#E8A92A"
    />,
    p,
  );

export const IconPlay = (p: IconProps) => wrap(<path d="M11 7l14 9-14 9z" fill="currentColor" />, p);

export const IconUndo = (p: IconProps) =>
  wrap(
    <>
      <path d="M9 12h11a6 6 0 0 1 0 12h-6" />
      <path d="M13 7l-5 5 5 5" />
    </>,
    p,
  );

export const IconHeart = (p: IconProps) =>
  wrap(<path d="M16 26s-10-6-10-13a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 7-10 13-10 13z" fill="#FF7A6B" stroke="#D9574A" />, p);

export const IconThumbUp = (p: IconProps) =>
  wrap(
    <>
      <path d="M10 14l5-9c2 0 3 2 2.5 4L17 13h7a2 2 0 0 1 2 2.4l-2 9A2 2 0 0 1 22 26H10z" fill="currentColor" fillOpacity={0.15} />
      <rect x="4" y="14" width="6" height="12" rx="1.5" />
    </>,
    p,
  );

export const IconThumbDown = (p: IconProps) => (
  <span style={{ display: "inline-flex", transform: "rotate(180deg)" }}>
    <IconThumbUp {...p} />
  </span>
);

export const IconGear = (p: IconProps) =>
  wrap(
    <>
      <circle cx="16" cy="16" r="4" />
      <path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8" />
    </>,
    p,
  );

export function Coin({ className, label }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle cx="16" cy="17" r="12" fill="#E8A92A" />
      <circle cx="16" cy="15" r="12" fill="#FFC94D" stroke="#E8A92A" strokeWidth="2" />
      <path d="M16 8.5l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#fff" opacity="0.9" />
    </svg>
  );
}

/** Symbol správně/zkus znovu – nikdy jen barva. */
export function OkBadge({ className }: IconProps) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden>
      <circle cx="22" cy="22" r="20" fill="#5CC17A" />
      <path d="M12 23l7 7 13-15" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RetryBadge({ className }: IconProps) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden>
      <circle cx="22" cy="22" r="20" fill="#FFC94D" />
      <path d="M14 20a9 9 0 1 1 2 9" stroke="#2B2340" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M11 14l3 7 7-3" stroke="#2B2340" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
