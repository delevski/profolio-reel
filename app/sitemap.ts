import type { MetadataRoute } from "next";
import { getBlogPosts, getCaseStudies, getLearnGuides } from "@/lib/content";
import { locales } from "@/lib/i18n/config";

import { SITE_URL } from "@/lib/constants";

const baseUrl = SITE_URL;

const staticRoutes = [
  "",
  "/about",
  "/blog",
  "/learn",
  "/ai-trends",
  "/projects",
  "/case-studies",
  "/services",
  "/apps",
  "/contact",
  "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getBlogPosts();

  const staticEntries = locales.flatMap((locale) =>
    staticRoutes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      // Skip lastmod when there is no reliable page-specific update date.
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    }))
  );

  const blogRoutes = locales.flatMap((locale) =>
    posts.map((post) => ({
      url: `${baseUrl}/${locale}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  const learnRoutes = locales.flatMap((locale) =>
    getLearnGuides().map((guide) => ({
      url: `${baseUrl}/${locale}/learn/${guide.slug}`,
      lastModified: new Date(guide.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  const caseStudyRoutes = locales.flatMap((locale) =>
    getCaseStudies().map((study) => ({
      url: `${baseUrl}/${locale}/case-studies/${study.slug}`,
      lastModified: new Date(study.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))
  );

  return [...staticEntries, ...blogRoutes, ...learnRoutes, ...caseStudyRoutes];
}
