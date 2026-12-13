import type { ToolCategory } from "@/lib/tools";

/**
 * Tailwind classes for each category's tint, shared by the home cards, the
 * /tools directory and the tool page header. Class names are written out in
 * full because Tailwind only generates classes it can find as whole strings.
 */
export interface CategoryStyle {
  /** Card background and border. */
  card: string;
  /** Card border on hover. */
  hover: string;
  /** Icon tile background (with a group-hover step for clickable cards). */
  iconBg: string;
  /** Icon tile background with no hover behavior. */
  iconBgStatic: string;
  /** Icon and accent text color; 700-level, readable at small sizes on white. */
  iconColor: string;
  /** Card title color on hover. */
  titleHover: string;
  /** Left accent bar on section headings. */
  accentBorder: string;
}

export const categoryStyles: Record<ToolCategory, CategoryStyle> = {
  "Negotiation Tools": {
    card: "bg-category-negotiation-50/50 border-category-negotiation-200/70",
    hover: "hover:border-category-negotiation-400",
    iconBg: "bg-category-negotiation-100 group-hover:bg-category-negotiation-200",
    iconBgStatic: "bg-category-negotiation-100",
    iconColor: "text-category-negotiation-700",
    titleHover: "group-hover:text-category-negotiation-700",
    accentBorder: "border-category-negotiation-400",
  },
  "Damages & Case Value": {
    card: "bg-category-damages-50/50 border-category-damages-200/70",
    hover: "hover:border-category-damages-400",
    iconBg: "bg-category-damages-100 group-hover:bg-category-damages-200",
    iconBgStatic: "bg-category-damages-100",
    iconColor: "text-category-damages-700",
    titleHover: "group-hover:text-category-damages-700",
    accentBorder: "border-category-damages-400",
  },
  "Money Math": {
    card: "bg-category-money-50/50 border-category-money-200/70",
    hover: "hover:border-category-money-500",
    iconBg: "bg-category-money-100 group-hover:bg-category-money-200",
    iconBgStatic: "bg-category-money-100",
    iconColor: "text-category-money-700",
    titleHover: "group-hover:text-category-money-700",
    accentBorder: "border-category-money-500",
  },
  "Date Tools": {
    card: "bg-category-dates-50/50 border-category-dates-200/70",
    hover: "hover:border-category-dates-400",
    iconBg: "bg-category-dates-100 group-hover:bg-category-dates-200",
    iconBgStatic: "bg-category-dates-100",
    iconColor: "text-category-dates-700",
    titleHover: "group-hover:text-category-dates-700",
    accentBorder: "border-category-dates-400",
  },
};
