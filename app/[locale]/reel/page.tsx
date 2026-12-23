import { StructuredData } from "@/components/layout/StructuredData";
import { localeAlternates } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/config";
import { readFileSync } from "fs";
import path from "path";
import type { Metadata } from "next";
import { ReelExperience } from "@/components/reel/ReelExperience";
import type { ReelManifest } from "@/lib/reel/types";

const metadata: Metadata = {
  title: "Reel",
  description:
    "Scroll-driven promotional reel — ideas into digital products, powered by AI.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Or Delevski — Reel",
    description:
      "Scroll-driven promotional reel — ideas into digital products, powered by AI.",
    type: "website",
    images: [
      {
        url: "/reel/og.jpg",
        width: 1200,
        height: 630,
        alt: "Or Delevski Reel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Or Delevski — Reel",
    description:
      "Scroll-driven promotional reel — ideas into digital products, powered by AI.",
    images: ["/reel/og.jpg"],
  },
  icons: {
    icon: [{ url: "/reel/icon-512.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/reel/icon-512.png", sizes: "512x512" }],
  },
};

function loadManifest(): ReelManifest {
  const file = path.join(process.cwd(), "public/reel/manifest.json");
  return JSON.parse(readFileSync(file, "utf8")) as ReelManifest;
}

type Props = { params: Promise<{ locale: Locale }> };
const titleFor = (locale: Locale) => locale === "he" ? "ריל" : "Reel";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { ...metadata, title: titleFor(locale), alternates: localeAlternates(locale, "/reel") };
}

export default async function ReelPage({ params }: Props) {
  const { locale } = await params;
  const manifest = loadManifest();
  return (
    <>
      <StructuredData locale={locale} trail={[{ path: "/reel", name: titleFor(locale) }]} />
      <ReelExperience manifest={manifest} />
    </>
  );
}
