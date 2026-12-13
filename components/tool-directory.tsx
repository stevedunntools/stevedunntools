import Link from "next/link";
import { CATEGORIES, TOOLS, categorySlug, toolHref } from "@/lib/tools";
import { categoryStyles } from "@/lib/category-styles";

/**
 * The /tools hub: every tool listed by category with its full description.
 * The home page shows the same tools as a card grid; this is the reference
 * view, with enough text per tool to choose between similar ones.
 */
export default function ToolDirectory() {
  return (
    <>
      {/* Jump links */}
      <nav aria-label="Tool categories" className="mb-10 flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const styles = categoryStyles[category.label];
          const count = TOOLS.filter((t) => t.category === category.label).length;
          return (
            <a
              key={category.label}
              href={`#${categorySlug(category.label)}`}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium bg-white ${styles.card} ${styles.hover} ${styles.iconColor} transition-colors focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:outline-none`}
            >
              {category.label}
              <span className="text-xs font-normal text-brand-muted">{count}</span>
            </a>
          );
        })}
      </nav>

      {CATEGORIES.map((category) => {
        const styles = categoryStyles[category.label];
        const tools = TOOLS.filter((t) => t.category === category.label);
        return (
          <section
            key={category.label}
            id={categorySlug(category.label)}
            aria-labelledby={`${categorySlug(category.label)}-heading`}
            className="mb-12 last:mb-0 scroll-mt-24"
          >
            <div className={`mb-4 border-l-4 pl-3 ${styles.accentBorder}`}>
              <h2
                id={`${categorySlug(category.label)}-heading`}
                className="text-lg font-semibold tracking-tight text-brand-primary"
              >
                {category.label}
              </h2>
              <p className="mt-0.5 text-sm text-brand-muted">{category.description}</p>
            </div>
            <ul className="rounded-xl border border-brand-border bg-white divide-y divide-brand-border/70">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <li key={tool.slug}>
                    <Link
                      href={toolHref(tool.slug)}
                      className="group flex items-start gap-4 px-4 py-4 sm:px-5 first:rounded-t-xl last:rounded-b-xl hover:bg-brand-bg transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-accent focus-visible:outline-none"
                    >
                      <span className={`shrink-0 w-10 h-10 rounded-lg ${styles.iconBg} flex items-center justify-center transition-colors`}>
                        <Icon className={`h-5 w-5 ${styles.iconColor}`} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className={`block font-semibold text-brand-primary ${styles.titleHover} transition-colors`}>
                          {tool.label}
                        </span>
                        <span className="mt-1 block text-sm text-brand-muted max-w-3xl">
                          {tool.pageDescription}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
