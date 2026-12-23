/** Static pages use the same schema builders as the rendered Next.js pages. */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Locale } from "../lib/i18n/config";
import { localeAlternates, localizedPath } from "../lib/i18n/navigation";
import { getDictionary } from "../lib/i18n/get-dictionary";
import { corePage, CORE_FOOTER_KEYS } from "../lib/core-seo";
import { BRAND_ICON, HOME_LABEL, breadcrumbList, homepageGraph, serializeJsonLd } from "../lib/structured-data";
import nav from "../lib/nav-items.json";

const check = process.argv.includes("--check");
const jsonLdSlot = /<script type="application\/ld\+json">[^<]*<\/script>\n/g;
const footerSlot = /<!-- seo-footer:start -->[\s\S]*?<!-- seo-footer:end -->\n/g;
const iconTag = `<link rel="icon" href="${BRAND_ICON}" type="image/svg+xml" sizes="any">`;
const iconSlot = /<link rel="icon"[^>]*>\n/g;
const escapeHtml = (text: string) => text.replace(/[&<>\"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
const script = (value: unknown) => `<script type="application/ld+json">${serializeJsonLd(value)}</script>`;

function footerLinks(locale: Locale, homeLink: boolean) {
  const pages = CORE_FOOTER_KEYS.map((key) => corePage(locale, key));
  const links = homeLink ? [{ path: "/", name: HOME_LABEL[locale] }, ...pages] : pages;
  return `<nav class="foot-links" aria-label="${escapeHtml(getDictionary(locale).footer.site)}">${links
    .map(({ path, name }) => `<a href="${localizedPath(locale, path)}">${escapeHtml(name)}</a>`).join("")}</nav>`;
}

function syncHome(locale: Locale, html: string) {
  const links = `<div class="wrap">${footerLinks(locale, false)}</div>`;
  return html.replace(jsonLdSlot, "").replace(iconSlot, "").replace(footerSlot, "")
    .replace(/<meta property="og:site_name"[^>]*>\n/g, "")
    .replace(/(<meta property="og:type"[^>]*>\n)/, '$1<meta property="og:site_name" content="ORDEL">\n')
    .replace(/href="https:\/\/(?:www\.)?linkedin.com\/in\/delevskior"/, `href="${nav.linkedin}"`)
    .replace("</head>", `${script(homepageGraph(locale))}\n${iconTag}\n</head>`)
    .replace("</footer>", `<!-- seo-footer:start -->\n${links}\n<!-- seo-footer:end -->\n</footer>`);
}

function syncAccessibility(locale: Locale, html: string) {
  const path = "/accessibility";
  const name = locale === "he" ? "הצהרת נגישות" : "Accessibility statement";
  const { languages } = localeAlternates(locale, path);
  const alternates = Object.entries(languages).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`).join("\n");
  const mark = `<a class="brand" href="${localizedPath(locale, "/")}" aria-label="ORDEL"><img class="wm" src="/v2/assets/wordmark.svg" alt="" width="92" height="36"></a>`;
  const footer = `<footer class="site-foot"><div class="wrap">${mark}${footerLinks(locale, true)}</div></footer>`;
  return html.replace(jsonLdSlot, "").replace(iconSlot, "").replace(footerSlot, "")
    .replace(/<link rel="alternate" hreflang="[^\"]+"[^>]*>\n/g, "")
    .replace("</head>", `${alternates}\n${script(breadcrumbList(locale, [{ path, name }]))}\n${iconTag}\n</head>`)
    .replace("</body>", `<!-- seo-footer:start -->\n${footer}\n<!-- seo-footer:end -->\n</body>`);
}

let stale = false;
for (const locale of ["en", "he"] as const) {
  const directory = resolve("public/v2", locale === "he" ? "he" : "");
  for (const [name, sync] of [["index.html", syncHome], ["accessibility.html", syncAccessibility]] as const) {
    const file = resolve(directory, name);
    const current = readFileSync(file, "utf8");
    const next = sync(locale, current);
    if (next === current) continue;
    stale = true;
    if (!check) writeFileSync(file, next);
    console.log(`${check ? "stale" : "updated"}: ${file}`);
  }
}
if (check && stale) process.exitCode = 1;
