import type { Locale } from "@/lib/i18n/config";
import { breadcrumbList, homepageGraph, serializeJsonLd, type Crumb } from "@/lib/structured-data";

type Props = { locale: Locale; trail?: [Crumb, ...Crumb[]] };

export function StructuredData({ locale, trail }: Props) {
  const data = trail ? breadcrumbList(locale, trail) : homepageGraph(locale);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
