import type { MetadataRoute } from "next";
import { TOOLS, toolHref } from "@/lib/tools";

const baseUrl = "https://stevedunntools.com";

/**
 * Every indexable page. Tools carry the `updated` date from the registry, so
 * lastModified reflects a real change to that tool. The static pages have no
 * lastModified: a build timestamp would claim every page changed on every
 * deploy, which search engines learn to ignore.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/tools", "/about", "/disclaimer", "/privacy"];
  return [
    ...staticPages.map((path) => ({ url: `${baseUrl}${path}` })),
    ...TOOLS.map((t) => ({ url: `${baseUrl}${toolHref(t.slug)}`, lastModified: t.updated })),
  ];
}
