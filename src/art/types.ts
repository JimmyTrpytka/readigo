import type { JSX } from "react";

/** Every illustration is a self-contained SVG drawn in a 120×120 viewBox. */
export type ArtComponent = (props: { className?: string; title?: string }) => JSX.Element;

/** Shared palette for all illustrations (keeps the world visually consistent). */
export const ART = {
  ink: "#2B2340",
  cream: "#FFF7E8",
  white: "#FFFFFF",
  sun: "#FFC94D",
  sunDark: "#F2A93B",
  coral: "#FF7A6B",
  coralDark: "#E35D52",
  pink: "#FFB3C7",
  leaf: "#5CC17A",
  leafDark: "#3E9E5E",
  teal: "#2FA58F",
  sky: "#7CC8FF",
  skyDark: "#4BA3E3",
  lavender: "#A99BFF",
  lavenderDark: "#7E6CF0",
  brown: "#B9825A",
  brownDark: "#8C5B3B",
  sand: "#F3D9A4",
  grey: "#C9C3D6",
  greyDark: "#8F88A3",
  shadow: "rgba(43,35,64,0.12)",
} as const;
