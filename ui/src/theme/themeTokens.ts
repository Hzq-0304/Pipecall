import { ColorScheme, ThemeMode } from "./themeTypes";

export interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceHover: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryHover: string;
  secondary: string;
  secondaryHover: string;
}

const accentByScheme: Record<ColorScheme, Pick<ThemeTokens, "primary" | "primaryHover" | "secondary" | "secondaryHover">> = {
  default: {
    primary: "#2563eb",
    primaryHover: "#1d4ed8",
    secondary: "#0f766e",
    secondaryHover: "#115e59",
  },
  blue: {
    primary: "#1d4ed8",
    primaryHover: "#1e40af",
    secondary: "#0891b2",
    secondaryHover: "#0e7490",
  },
  purple: {
    primary: "#7c3aed",
    primaryHover: "#6d28d9",
    secondary: "#be185d",
    secondaryHover: "#9d174d",
  },
  green: {
    primary: "#15803d",
    primaryHover: "#166534",
    secondary: "#ca8a04",
    secondaryHover: "#a16207",
  },
};

export function getThemeTokens(mode: ThemeMode, colorScheme: ColorScheme): ThemeTokens {
  const accents = accentByScheme[colorScheme];

  if (mode === "dark") {
    return {
      bg: "#0f172a",
      surface: "#111827",
      surfaceHover: "#1f2937",
      text: "#e5e7eb",
      textMuted: "#9ca3af",
      border: "#334155",
      ...accents,
    };
  }

  return {
    bg: "#f6f7f9",
    surface: "#ffffff",
    surfaceHover: "#f1f5f9",
    text: "#111827",
    textMuted: "#64748b",
    border: "#d8dee8",
    ...accents,
  };
}
