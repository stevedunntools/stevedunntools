import Link from "next/link";
import { CATEGORIES, TOOLS, categorySlug, toolHref, type ToolCategory } from "@/lib/tools";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

interface CategoryStyle {
  card: string;
  hover: string;
  iconBg: string;
  iconColor: string;
  titleHover: string;
}

const categoryStyles: Record<ToolCategory, CategoryStyle> = {
  "Negotiation Tools": {
    card: "bg-category-negotiation-50/50 border-category-negotiation-200/70",
    hover: "hover:border-category-negotiation-400",
    iconBg:
      "bg-category-negotiation-100 group-hover:bg-category-negotiation-200",
    iconColor: "text-category-negotiation-700",
    titleHover: "group-hover:text-category-negotiation-700",
  },
  "Damages & Case Value": {
    card: "bg-category-damages-50/50 border-category-damages-200/70",
    hover: "hover:border-category-damages-400",
    iconBg: "bg-category-damages-100 group-hover:bg-category-damages-200",
    iconColor: "text-category-damages-700",
    titleHover: "group-hover:text-category-damages-700",
  },
  "Money Math": {
    card: "bg-category-money-50/50 border-category-money-200/70",
    hover: "hover:border-category-money-500",
    iconBg: "bg-category-money-100 group-hover:bg-category-money-200",
    iconColor: "text-category-money-700",
    titleHover: "group-hover:text-category-money-700",
  },
  "Date Tools": {
    card: "bg-category-dates-50/50 border-category-dates-200/70",
    hover: "hover:border-category-dates-400",
    iconBg: "bg-category-dates-100 group-hover:bg-category-dates-200",
    iconColor: "text-category-dates-700",
    titleHover: "group-hover:text-category-dates-700",
  },
};

/**
 * All tools grouped by category, rendered as cards. Shared by the homepage
 * and the /tools hub so the two never drift apart.
 */
export default function ToolCardGrid() {
  return (
    <>
      {CATEGORIES.map((category) => {
        const styles = categoryStyles[category.label];
        const tools = TOOLS.filter((t) => t.category === category.label);
        return (
          <div key={category.label} id={categorySlug(category.label)} className="mb-12 last:mb-0 scroll-mt-24">
            <div className="mb-5">
              <h2 className="text-lg font-semibold tracking-tight text-brand-primary">
                {category.label}
              </h2>
              <p className="mt-1 text-sm text-brand-muted">{category.description}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.slug}
                    href={toolHref(tool.slug)}
                    className="group rounded-xl focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:outline-none"
                  >
                    <Card className={`h-full ${styles.card} ${styles.hover} hover:shadow-md transition-all duration-200`}>
                      <CardHeader>
                        <div className="flex items-start gap-3">
                          <div className={`shrink-0 w-10 h-10 rounded-lg ${styles.iconBg} flex items-center justify-center transition-colors`}>
                            <Icon className={`h-5 w-5 ${styles.iconColor}`} />
                          </div>
                          <CardTitle className={`text-brand-primary ${styles.titleHover} transition-colors pt-1.5`}>
                            {tool.label}
                          </CardTitle>
                        </div>
                        <CardDescription className="text-brand-muted mt-3">
                          {tool.cardDescription}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
