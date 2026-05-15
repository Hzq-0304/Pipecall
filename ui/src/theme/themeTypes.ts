export type ThemeMode = "light" | "dark";

export type ColorScheme = "default" | "blue" | "purple" | "green";

export interface ThemeState {
  mode: ThemeMode;
  colorScheme: ColorScheme;
}
