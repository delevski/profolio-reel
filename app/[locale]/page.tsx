import { StructuredData } from "@/components/layout/StructuredData";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/ui/Marquee";
import { BlogPreview } from "@/components/sections/BlogPreview";
import { LearnPreview } from "@/components/sections/LearnPreview";
import { TrendsSection } from "@/components/sections/TrendsSection";
import { AppsPreview } from "@/components/sections/AppsPreview";
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";
import { AgentOfficeShowcase } from "@/components/sections/AgentOfficeShowcase";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { ConnectSection } from "@/components/sections/ConnectSection";
import { getSiteConfig } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/i18n/navigation";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return { alternates: localeAlternates(locale, "/") };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const site = getSiteConfig(locale);

  return (
    <>
      <StructuredData locale={locale} />
      <Hero site={site} locale={locale} />
      <Marquee />
      <BlogPreview locale={locale} />
      <LearnPreview locale={locale} />
      <TrendsSection />
      <AppsPreview locale={locale} />
      <ProjectsPreview locale={locale} />
      <AgentOfficeShowcase locale={locale} />
      <TestimonialsSection locale={locale} />
      <ConnectSection site={site} locale={locale} />
    </>
  );
}
