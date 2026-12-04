import Link from "next/link";
import { TOOLS, toolBySlug, toolHref } from "@/lib/tools";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

/**
 * Links to the other tools in this tool's category, followed by the tools in
 * other categories its registry entry lists as related (server component).
 */
export default function RelatedTools({ href }: { href: string }) {
  const tool = TOOLS.find((t) => toolHref(t.slug) === href);
  if (!tool) return null;

  const sameCategory = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug);
  const curated = (tool.related ?? [])
    .map(toolBySlug)
    .filter((t) => t.slug !== tool.slug && !sameCategory.includes(t));
  const related = [...sameCategory, ...curated];
  if (related.length === 0) return null;

  return (
    <section className="mt-12 print:hidden" aria-label="Related tools">
      <h2 className="text-base font-semibold text-brand-primary mb-4">
        {curated.length > 0 ? "Related tools" : `More ${tool.category.toLowerCase()}`}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {related.map((t) => (
          <Link
            key={t.slug}
            href={toolHref(t.slug)}
            className="group rounded-xl focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:outline-none"
          >
            <Card className="h-full bg-white border-brand-border hover:border-brand-accent hover:shadow-md transition-all duration-200">
              <CardHeader>
                <CardTitle className="text-brand-primary text-base group-hover:text-brand-accent transition-colors">
                  {t.label}
                </CardTitle>
                <CardDescription className="text-brand-muted">
                  {t.cardDescription}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
