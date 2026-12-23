import site from "../content/site.en.json";
import { SITE_URL } from "./constants";
import type { Locale } from "./i18n/config";
import { localizedPath } from "./i18n/navigation";
import nav from "./nav-items.json";

export const BRAND_ICON = "/v2/assets/symbol.svg";
export const HOME_LABEL = { en: "Home", he: "דף הבית" } as const;

const context = "https://schema.org";
const website = { "@id": `${SITE_URL}/#website` };
const organization = { "@id": `${SITE_URL}/#organization` };
const person = { "@id": `${SITE_URL}/#person` };
const pageUrl = (locale: Locale, path: string) => `${SITE_URL}${localizedPath(locale, path)}`;

export function homepageGraph(locale: Locale) {
  return {
    "@context": context,
    "@graph": [
      {
        "@type": "WebSite", ...website,
        name: "ORDEL", alternateName: "אור דלבסקי", url: SITE_URL,
        inLanguage: locale, publisher: organization,
      },
      {
        "@type": "Organization", ...organization,
        name: "ORDEL", url: SITE_URL, logo: `${SITE_URL}${BRAND_ICON}`,
        founder: person, sameAs: [nav.linkedin],
        contactPoint: {
          "@type": "ContactPoint", contactType: "business inquiries",
          email: site.contact.email, telephone: site.contact.phone,
          url: pageUrl(locale, "/contact"), availableLanguage: ["English", "Hebrew"],
        },
        address: { "@type": "PostalAddress", addressLocality: "Ramat-Gan", addressCountry: "IL" },
      },
      {
        "@type": "Person", ...person,
        name: "אור דלבסקי", alternateName: "Or Delevski", jobTitle: "CTO / VP R&D",
        worksFor: organization, url: pageUrl(locale, "/about"), sameAs: [nav.linkedin],
      },
    ] as const,
  };
}

export type Crumb = { path: string; name: string };

export function breadcrumbList(locale: Locale, crumbs: [Crumb, ...Crumb[]]) {
  const trail = [{ path: "/", name: HOME_LABEL[locale] }, ...crumbs];
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ path, name }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: pageUrl(locale, path),
    })),
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
