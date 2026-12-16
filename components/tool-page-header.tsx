import Link from "next/link";
import { toolCategory } from "@/lib/navigation";
import { TOOLS, categorySlug, toolHref } from "@/lib/tools";
import { categoryStyles } from "@/lib/category-styles";

interface ToolPageHeaderProps {
  /** Tool route, e.g. "/tools/bracket-generator" — used to look up the category label. */
  href: string;
  title: string;
  description: string;
}

const BASE_URL = "https://stevedunntools.com";

export default function ToolPageHeader({
  href,
  title,
  description,
}: ToolPageHeaderProps) {
  const category = toolCategory(href);
  const slug = categorySlug(category);
  const tool = TOOLS.find((t) => toolHref(t.slug) === href);
  const styles = tool ? categoryStyles[tool.category] : null;
  const Icon = tool?.icon;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: title,
        description,
        url: `${BASE_URL}${href}`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: {
          "@type": "Person",
          name: "Steve Dunn",
          url: `${BASE_URL}/about`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: category, item: `${BASE_URL}/tools#${slug}` },
          { "@type": "ListItem", position: 3, name: title, item: `${BASE_URL}${href}` },
        ],
      },
    ],
  };

  return (
    <div className="report-head mb-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div>
        <nav aria-label="Breadcrumb" className="mb-2 print:hidden">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted">
            <li>
              <Link
                href="/"
                className="text-brand-accent-text hover:underline"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">&rsaquo;</li>
            <li>
              <Link
                href={`/tools#${slug}`}
                className={`${styles ? styles.iconColor : "text-brand-accent-text"} font-medium hover:underline`}
              >
                {category}
              </Link>
            </li>
            <li aria-hidden="true">&rsaquo;</li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <div className="flex items-center gap-3">
          {Icon && styles && (
            <span className={`shrink-0 w-11 h-11 rounded-lg ${styles.iconBgStatic} flex items-center justify-center print:hidden`}>
              <Icon className={`h-6 w-6 ${styles.iconColor}`} aria-hidden="true" />
            </span>
          )}
          <h1 className="text-3xl font-bold text-brand-primary">{title}</h1>
        </div>
        <p className="mt-2 text-brand-muted max-w-2xl">{description}</p>
      </div>
    </div>
  );
}
