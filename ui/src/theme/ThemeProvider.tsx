import { createContext, ReactNode, useContext, useMemo, useState, type CSSProperties } from "react";
import { getThemeTokens } from "./themeTokens";
import { ColorScheme, ThemeMode, ThemeState } from "./themeTypes";

interface ThemeContextValue extends ThemeState {
  setMode: (mode: ThemeMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeVariables(tokens: ReturnType<typeof getThemeTokens>): CSSProperties {
  return {
    "--pc-bg": tokens.bg,
    "--pc-surface": tokens.surface,
    "--pc-surface-hover": tokens.surfaceHover,
    "--pc-text": tokens.text,
    "--pc-text-muted": tokens.textMuted,
    "--pc-border": tokens.border,
    "--pc-primary": tokens.primary,
    "--pc-primary-hover": tokens.primaryHover,
    "--pc-secondary": tokens.secondary,
    "--pc-secondary-hover": tokens.secondaryHover,
  } as CSSProperties;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("light");
  const [colorScheme, setColorScheme] = useState<ColorScheme>("default");

  const value = useMemo(
    () => ({
      mode,
      colorScheme,
      setMode,
      setColorScheme,
    }),
    [mode, colorScheme],
  );

  const tokens = getThemeTokens(mode, colorScheme);

  return (
    <ThemeContext.Provider value={value}>
      <div className="theme-root" data-theme-mode={mode} data-color-scheme={colorScheme} style={applyThemeVariables(tokens)}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return context;
}
