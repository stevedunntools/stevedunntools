import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react-native";
import { TOOLS, type ToolDef } from "@web/lib/tools";

export { CATEGORIES, TOOLS, toolBySlug, type ToolCategory, type ToolDef } from "@web/lib/tools";

/**
 * The website's tool list names its icons from the web icon package. In the
 * app the bundler swaps that package for the native one (metro.config.js),
 * which has the same icons, so only the type needs correcting here.
 */
export function toolIcon(tool: ToolDef): ComponentType<LucideProps> {
  return tool.icon as unknown as ComponentType<LucideProps>;
}

/** The slug in a website link such as "/tools/contingency-calculator", if it is a tool link. */
export function slugFromHref(href: string): string | null {
  const match = /^\/tools\/([a-z0-9-]+)$/.exec(href);
  return match && TOOLS.some((t) => t.slug === match[1]) ? match[1] : null;
}
