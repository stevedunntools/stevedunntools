import { useColorScheme, useWindowDimensions } from "react-native";
import type { ToolCategory } from "@web/lib/tools";

/**
 * Colours for light and dark mode. The light palette is the website's
 * (app/globals.css); the dark palette is the same hues on a navy ground.
 * The app follows the device setting; there is no in-app switch.
 */
export interface Palette {
  /** Screen background. */
  bg: string;
  /** Cards, header and tab bar. */
  surface: string;
  /** Text inputs. */
  field: string;
  text: string;
  muted: string;
  border: string;
  /** Slider, focus rings, large result numbers. */
  accent: string;
  /** Accent used for text, dark enough to read at small sizes. */
  accentText: string;
  /** Filled buttons. */
  cta: string;
  onCta: string;
  error: string;
  success: string;
}

const light: Palette = {
  bg: "#F7F8FA",
  surface: "#FFFFFF",
  field: "#FFFFFF",
  text: "#2D3047",
  muted: "#6B7280",
  border: "#D1D5DB",
  accent: "#4A90D9",
  accentText: "#2F6DB3",
  cta: "#3A7BC2",
  onCta: "#FFFFFF",
  error: "#DC2626",
  success: "#16A34A",
};

const dark: Palette = {
  bg: "#12141D",
  surface: "#1C1F2D",
  field: "#252938",
  text: "#ECEEF4",
  muted: "#A1A7B5",
  border: "#3A3F54",
  accent: "#5FA3E6",
  accentText: "#7DB6EE",
  cta: "#3A7BC2",
  onCta: "#FFFFFF",
  error: "#F87171",
  success: "#4ADE80",
};

export interface CategoryColors {
  /** Icon tile background. */
  tile: string;
  /** Icon and heading accent. */
  ink: string;
}

const categoryLight: Record<ToolCategory, CategoryColors> = {
  "Negotiation Tools": { tile: "#DBEAFE", ink: "#1D4ED8" },
  "Damages & Case Value": { tile: "#FFEDD5", ink: "#C2410C" },
  "Money Math": { tile: "#D1FAE5", ink: "#047857" },
  "Date Tools": { tile: "#EDE9FE", ink: "#6D28D9" },
};

const categoryDark: Record<ToolCategory, CategoryColors> = {
  "Negotiation Tools": { tile: "#1E3A6E", ink: "#93C5FD" },
  "Damages & Case Value": { tile: "#5A2A0E", ink: "#FDBA74" },
  "Money Math": { tile: "#0B4A38", ink: "#6EE7B7" },
  "Date Tools": { tile: "#3B2A73", ink: "#C4B5FD" },
};

export interface Theme {
  dark: boolean;
  colors: Palette;
  category: Record<ToolCategory, CategoryColors>;
}

const themes: Record<"light" | "dark", Theme> = {
  light: { dark: false, colors: light, category: categoryLight },
  dark: { dark: true, colors: dark, category: categoryDark },
};

export function useTheme(): Theme {
  return themes[useColorScheme() === "dark" ? "dark" : "light"];
}

/** Content never grows wider than this, so tablets get a centred column. */
export const MAX_CONTENT_WIDTH = 720;

/** The two-pane tool layout never grows wider than this. */
export const MAX_TWO_PANE_WIDTH = 1180;

/**
 * True when the window has room for inputs and results side by side: an
 * unfolded iPhone Duo, a tablet, a large desktop window. Decided by the size
 * of the window, never by device name, so a tablet in a narrow split view gets
 * the phone layout. The height test keeps ordinary phones turned sideways
 * (wide but short) on the single column.
 */
export function useTwoPane(): boolean {
  const { width, height } = useWindowDimensions();
  return width >= 600 && height >= 520;
}
