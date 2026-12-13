import Link from "next/link";
import { CATEGORIES, TOOLS, categorySlug, toolHref } from "@/lib/tools";
import { categoryStyles } from "@/lib/category-styles";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

/**
 * All tools grouped by category, rendered as cards on the home page. The
 * /tools hub lists the same tools with fuller descriptions (ToolDirectory);
 * both read the registry, so they never drift apart.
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
