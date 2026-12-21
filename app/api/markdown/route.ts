import { NextRequest, NextResponse } from "next/server";
import { getTrendDigests } from "@/lib/ai-trends";
import { getSiteConfig, getProjects, getApps, getBlogPosts, getBlogPost, getLearnGuides, getLearnGuide, getCaseStudies, getCaseStudy } from "@/lib/content";
import { reelCaptions } from "@/lib/reel/captions";
import { siteUrl } from "@/lib/agent/readiness";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const pathname = request.headers.get("x-agent-content-path") ?? request.nextUrl.searchParams.get("path") ?? "/";
  const segments = pathname.split("/").filter(Boolean);
  const locale: Locale = segments[0] === "he" ? "he" : "en";
  if (segments[0] === "he" || segments[0] === "en") segments.shift();
  const route = segments.join("/");
  const site = getSiteConfig(locale);
  const link = (label: string, path: string) => `[${label}](${siteUrl}/${locale}${path})`;
  const contact = `## ${locale === "he" ? "יצירת קשר" : "Contact"}\n\n${site.contact.email}\n\n${site.contact.phone}\n\n${site.contact.location}\n\n${link("Contact page", "/contact")}`;
  let body: string | undefined;
  // "index" is the .md twin URL of a locale homepage (/index.md, /he/index.md).
  if (!route || route === "index" || route === "about") {
    body = `# ${site.name}\n\n> ${site.subtitle}\n\n${site.about.bio.join("\n\n")}\n\n## Experience\n\n${site.experience.map((e) => `### ${e.title} - ${e.company}\n\n${e.period}\n\n${e.bullets.map((b) => `- ${b}`).join("\n")}`).join("\n\n")}\n\n## Pages\n\n${["reel", "projects", "case-studies", "apps", "blog", "learn", "ai-trends", "contact"].map((p) => `- ${link(p, `/${p}`)}`).join("\n")}\n\n${contact}`;
    if (route !== "about") {
      const services = getDictionary(locale).pages.services;
      body += `\n\n## ${services.label}\n\n${services.subtitle}\n\n${link(services.title, "/services")}`;
    }
  } else if (route === "services") {
    const p = getDictionary(locale).pages.services;
    body = [
      `# ${p.title}\n\n> ${p.subtitle}`,
      ...p.intro,
      `${p.exampleText} ${link(p.exampleLabel, "/case-studies/agent-office")}`,
      ...p.services.map(({ title, text }) => `## ${title}\n\n${text}`),
      `## ${p.processTitle}\n\n${p.steps.map(({ title, text }, i) => `${i + 1}. **${title}**: ${text}`).join("\n")}`,
      `## ${p.faqTitle}\n\n${p.faq.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n")}`,
      `## ${p.ctaTitle}\n\n${p.ctaText}\n\n${link(p.ctaContact, "/contact")}`,
    ].join("\n\n");
  } else if (route === "reel") {
    body = `# ${site.brand} - ${locale === "he" ? "ריל" : "Reel"}\n\n> ${locale === "he" ? "הופכים רעיונות למוצרים דיגיטליים" : "Turning ideas into digital products"}\n\n${reelCaptions(locale).map((c) => `- ${c}`).join("\n")}\n\n${contact}`;
  } else if (route === "contact") body = `# ${site.name}\n\n${contact}`;
  else if (route === "projects") body = `# Projects\n\n${getProjects(locale).map((p) => `## ${p.name}\n\n${p.description}\n\n${p.stack.join(", ")}\n\n${p.href ? `[Source](${p.href})` : ""}`).join("\n\n")}`;
  else if (route === "apps") body = `# Apps\n\n${getApps(locale).map((a) => `## ${a.name}\n\n${a.tagline}\n\n${a.description}\n\n[Visit](${a.href})`).join("\n\n")}`;
  else if (route === "ai-trends") body = `# AI Trends\n\n${getTrendDigests(locale).map((d) => `## ${d.date}\n\n${d.trendOfTheDay ? `**${d.trendOfTheDay.title}**: ${d.trendOfTheDay.excerpt} ${link("Post", `/blog/${d.trendOfTheDay.slug}`)}\n\n` : ""}${d.items.map((i) => `- [${i.title}](${i.href}) (${i.source}): ${i.summary}`).join("\n")}`).join("\n\n")}`;
  else if (route === "blog" || route === "learn") {
    const docs = route === "blog" ? await getBlogPosts(locale) : getLearnGuides(locale);
    body = `# ${route === "blog" ? "Blog" : "Learning guides"}\n\n${docs.map((d) => `- ${link(d.title, `/${route}/${d.slug}`)}: ${d.excerpt}`).join("\n")}`;
  } else if (route === "case-studies") {
    body = `# Case studies\n\n${getCaseStudies(locale).map((d) => `- ${link(d.title, `/case-studies/${d.slug}`)}: ${d.excerpt}`).join("\n")}`;
  } else if (segments.length === 2 && segments[0] === "case-studies") {
    const doc = getCaseStudy(segments[1], locale);
    if (doc) body = `# ${doc.title}\n\n${doc.excerpt}\n\n${doc.content}`;
  } else if (segments.length === 2 && ["blog", "learn"].includes(segments[0])) {
    const doc = segments[0] === "blog" ? await getBlogPost(segments[1], locale) : getLearnGuide(segments[1], locale);
    if (doc) body = `# ${doc.title}\n\n${doc.excerpt}\n\n${doc.content}`;
  } else if (route === "privacy") {
    // Keep the HTML privacy policy authoritative rather than inventing a summary.
    body = `# Privacy policy\n\nRead the site's published ${link("privacy policy", "/privacy")} for privacy and data handling details.`;
  }
  const status = body ? 200 : 404;
  if (body) {
    // YAML frontmatter so agents get document metadata without scraping (title + description/canonical).
    const title = body.match(/^# (.+)$/m)?.[1] ?? site.name;
    const tagline = body.match(/^> (.+)$/m)?.[1];
    const canonicalPath = route && route !== "index" ? `/${route}` : "";
    const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const frontmatter = [`title: "${esc(title)}"`];
    if (tagline) frontmatter.push(`description: "${esc(tagline)}"`);
    frontmatter.push(`canonical: ${siteUrl}/${locale}${canonicalPath}`);
    body = `---\n${frontmatter.join("\n")}\n---\n\n${body}`;
  }
  body ??= `# 404 - Page not found\n\nThe requested page does not exist on Or Delevski's website. Find available pages in the [site guide](${siteUrl}/llms.txt) or [sitemap](${siteUrl}/sitemap.xml).`;
  return new NextResponse(`${body}\n`, { status, headers: {
    "Content-Type": "text/markdown; charset=utf-8", "Vary": "Accept",
    "Cache-Control": "private, no-store", "Content-Language": locale,
    "Link": `</llms.txt>; rel="describedby"`,
  } });
}
