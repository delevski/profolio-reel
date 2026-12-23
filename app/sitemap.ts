import type { MetadataRoute } from "next";
import { getBlogPosts, getCaseStudies, getLearnGuides } from "@/lib/content";
import { locales, type Locale } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/navigation";
import { CORE_PATHS } from "@/lib/core-seo";

function entry(locale: Locale, path: string, updatedAt?: string): MetadataRoute.Sitemap[number] {
  const { canonical, languages } = localeAlternates(locale, path);
  return {
    url: canonical,
    alternates: { languages },
    // The sitemap must not claim that a deploy, or an unverified publish date, was an edit.
    ...(updatedAt && Number.isFinite(Date.parse(updatedAt)) ? { lastModified: updatedAt } : {}),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const groups = await Promise.all(locales.map(async (locale) => [
    ...["/", ...CORE_PATHS].map((path) => entry(locale, path)),
    ...(await getBlogPosts(locale)).map((post) => entry(locale, `/blog/${post.slug}`, post.updatedAt)),
    ...getLearnGuides(locale).map((guide) => entry(locale, `/learn/${guide.slug}`, guide.updatedAt)),
    ...getCaseStudies(locale).map((study) => entry(locale, `/case-studies/${study.slug}`, study.updatedAt)),
  ]));
  return groups.flat();
}
