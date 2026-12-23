import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { CORE_PATHS, CORE_FOOTER_KEYS, coreMetadata, corePage } from "../lib/core-seo";
import { BRAND_ICON, breadcrumbList, homepageGraph } from "../lib/structured-data";

for (const locale of ["en", "he"] as const) {
  const base = locale === "en" ? "public/v2" : "public/v2/he";
  const expectedTitle = locale === "en" ? "Or Delevski — Founder of ORDEL · CTO / VP R&D" : 'אור דלבסקי — מייסד ORDEL · CTO / סמנכ"ל מו"פ';
  test(`${locale} static homepage has one shared graph, stable brand asset, unchanged title and localized footer`, () => {
    const $ = load(readFileSync(`${base}/index.html`, "utf8"));
    assert.equal($("title").text(), expectedTitle);
    assert.equal($("head script[type='application/ld+json']").length, 1);
    assert.deepEqual(JSON.parse($("head script[type='application/ld+json']").text()), homepageGraph(locale));
    const [website, org, person] = homepageGraph(locale)["@graph"];
    assert.equal(website.inLanguage, locale);
    assert.equal(website.url, "https://ordel.dev");
    assert.equal(website.publisher["@id"], org["@id"]);
    assert.equal(org.founder["@id"], person["@id"]);
    assert.equal(person.worksFor["@id"], org["@id"]);
    assert.equal(person.url, `https://ordel.dev/${locale}/about`);
    assert.deepEqual([...org.sameAs], ["https://www.linkedin.com/in/delevskior"]);
    assert.equal($("head link[rel=icon]").attr("href"), BRAND_ICON);
    assert.match(readFileSync(`public${BRAND_ICON}`, "utf8"), /width="256" height="256"/);
    for (const key of CORE_FOOTER_KEYS) {
      const { path, name } = corePage(locale, key);
      assert.equal($(`footer a[href="/${locale}${path}"]`).text(), name);
      assert.equal($(`.nav-links a[href="/${locale}${path}"]`).text(), name);
    }
  });

  test(`${locale} accessibility routes keep bilingual alternates and have a footer home link`, () => {
    const $ = load(readFileSync(`${base}/accessibility.html`, "utf8"));
    assert.equal($("link[rel=canonical]").attr("href"), `https://ordel.dev/${locale}/accessibility`);
    assert.equal($("link[hreflang=he]").attr("href"), "https://ordel.dev/he/accessibility");
    assert.equal($("link[hreflang=x-default]").attr("href"), "https://ordel.dev/en/accessibility");
    assert.equal($(`footer a[href="/${locale}"]`).length, 2);
  });

  test(`${locale} breadcrumbs follow the localized index and detail route`, () => {
    const crumbs = breadcrumbList(locale, [{ name: corePage(locale, "blog").name, path: "/blog" }, { name: "Post", path: "/blog/post" }]);
    assert.deepEqual(crumbs.itemListElement.map((entry) => entry.position), [1, 2, 3]);
    assert.deepEqual(crumbs.itemListElement.map((entry) => entry.item), [`https://ordel.dev/${locale}`, `https://ordel.dev/${locale}/blog`, `https://ordel.dev/${locale}/blog/post`]);
  });
}

test("nine key page titles and descriptions are unique in each language and use reciprocal hreflang", () => {
  const titles = new Set<string>(), descriptions = new Set<string>();
  const covered = new Set<string>();
  for (const locale of ["en", "he"] as const) {
    for (const key of ["about", "services", "projects", "caseStudies", "blog", "learn", "aiTrends", "apps", "contact"] as const) {
      const { path, name } = corePage(locale, key);
      const meta = coreMetadata(locale, key);
      assert.deepEqual(meta.title, { absolute: `${name} | ORDEL` });
      const { canonical, languages } = meta.alternates!;
      assert.equal(canonical, `https://ordel.dev/${locale}${path}`);
      assert.deepEqual(languages, { en: `https://ordel.dev/en${path}`, he: `https://ordel.dev/he${path}`, "x-default": `https://ordel.dev/en${path}` });
      assert.ok(typeof meta.description === "string" && meta.description.trim());
      titles.add(`${name} | ORDEL`); descriptions.add(meta.description); covered.add(path);
    }
  }
  assert.equal(titles.size, 18); assert.equal(descriptions.size, 18);
  assert.deepEqual([...covered].sort(), [...CORE_PATHS].sort());
});
