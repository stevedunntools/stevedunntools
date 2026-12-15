import { BLUE, GREEN, RED } from "@web/lib/chart-utils";
import { useTheme } from "@/theme";

export interface ChartColors {
  plaintiff: string;
  defendant: string;
  projected: string;
  desired: string;
  settlement: string;
  grid: string;
  axis: string;
  label: string;
  /** Drawn behind value labels and around dots so they stay readable over lines. */
  halo: string;
}

/** The website's chart colours in light mode; brighter versions on the dark ground. */
export function useChartColors(): ChartColors {
  const { dark, colors } = useTheme();
  return dark
    ? {
        plaintiff: "#5FA3E6",
        defendant: "#F87171",
        projected: "#4ADE80",
        desired: "#A78BFA",
        settlement: "#FBBF24",
        grid: "#2C3145",
        axis: colors.border,
        label: colors.muted,
        halo: colors.surface,
      }
    : {
        plaintiff: BLUE,
        defendant: RED,
        projected: GREEN,
        desired: "#7C3AED",
        settlement: "#B45309",
        grid: "#E5E7EB",
        axis: colors.border,
        label: colors.muted,
        halo: colors.surface,
      };
}
