/** Rimvio Hub Design System — SSOT (UI Design + Design System). */

export const hubDesignTokens = {
  color: {
    bg: "#0b0b0f",
    surface: "#121218",
    sidebar: "#08080c",
    border: "rgba(255, 255, 255, 0.08)",
    textPrimary: "#f4f4f5",
    textMuted: "#71717a",
    accent: "#7c3aed",
    accentHover: "#6d28d9",
    accentSoft: "rgba(124, 58, 237, 0.22)",
    warning: "#f59e0b",
    success: "#34d399",
  },
  radius: {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1rem",
    pill: "9999px",
  },
  font: {
    sans: '"Pretendard", system-ui, sans-serif',
    size: {
      caption: "0.6875rem",
      body: "0.875rem",
      lead: "0.9375rem",
      h3: "1.125rem",
      h2: "1.5rem",
      h1: "1.65rem",
    },
  },
  spacing: {
    pageX: "1.5rem",
    pageY: "1.5rem",
    section: "2.5rem",
    card: "1rem",
  },
  shadow: {
    accentGlow: "0 0 20px rgba(124, 58, 237, 0.35)",
    card: "0 8px 32px rgba(0, 0, 0, 0.35)",
  },
} as const;

export type HubButtonVariant = "primary" | "secondary" | "ghost";
export type HubButtonSize = "sm" | "md" | "lg";
