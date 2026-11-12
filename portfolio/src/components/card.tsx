import type { CSSProperties, HTMLAttributes } from "react";
import SpotlightCard from "./react-bits/spotlight-card";

const CARD_STYLE = {
  "--spotlight-card-surface": "var(--card)",
  "--spotlight-card-border": "var(--border)",
  "--spotlight-card-shadow": "none",
} as CSSProperties;

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <SpotlightCard
      spotlightColor="var(--color-accent)"
      intensity={0.12}
      spotlightSize={320}
      borderGlow={0.9}
      proximity={60}
      flare={false}
      className={`card-glow rounded-lg ${className}`}
      style={CARD_STYLE}
      {...props}
    />
  );
}
