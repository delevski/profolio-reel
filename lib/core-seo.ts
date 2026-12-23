import type { Metadata } from "next";
import type { Locale } from "./i18n/config";
import { getDictionary } from "./i18n/get-dictionary";
import { localeAlternates } from "./i18n/navigation";
import nav from "./nav-items.json";

export const CORE_FOOTER_KEYS = ["services", "projects", "about", "blog", "contact"] as const;

const descriptions = {
  services: {
    en: "ORDEL builds business websites, workflow automations and AI agents. See what we build, how projects work and how to book an introductory call.",
    he: "ORDEL בונה אתרים לעסקים, אוטומציות וסוכני AI. כאן אפשר לראות מה אנחנו בונים, איך נראה תהליך העבודה ואיך קובעים שיחת היכרות.",
  },
  projects: {
    en: "Explore the software Or Delevski has built and led, with live demos and source links for selected AI, fintech, web and mobile projects.",
    he: "פרויקטים שאור דלבסקי בנה או הוביל בתחומי AI, פינטק, ווב ומובייל, עם קישורים להדגמות ולקוד בפרויקטים נבחרים.",
  },
  caseStudies: {
    en: "Read ORDEL case studies on agent systems, from architecture and operating costs to reliability and security trade-offs.",
    he: "מקרי בוחן של ORDEL על מערכות סוכני AI: החלטות ארכיטקטורה, עלויות תפעול, אמינות ואבטחה.",
  },
  blog: {
    en: "Read Or Delevski’s posts on AI, software development and building products, including write-ups on tools and trends.",
    he: "הבלוג של אור דלבסקי על בינה מלאכותית, פיתוח תוכנה ובניית מוצרים, כולל סקירות של כלים וטרנדים.",
  },
  learn: {
    en: "Browse ORDEL’s tutorials and guides for using AI tools and putting development techniques into practice.",
    he: "מדריכים וטוטוריאלים של ORDEL לשימוש בכלי AI וליישום שיטות עבודה בפיתוח.",
  },
  aiTrends: {
    en: "Follow ORDEL’s daily AI digest for projects gaining attention on GitHub and Hugging Face, with plain-language summaries and a featured trend.",
    he: "תקציר ה-AI היומי של ORDEL מציג פרויקטים בולטים ב-GitHub וב-Hugging Face, עם הסברים בעברית וטרנד נבחר.",
  },
  apps: {
    en: "Browse ORDEL’s commercial apps and website templates. Open live previews for selected products to see how they work.",
    he: "אפליקציות מסחריות ותבניות אתרים של ORDEL, עם הדגמות חיות למוצרים נבחרים.",
  },
  about: {
    en: "Meet Or Delevski, founder of ORDEL and a CTO / VP R&D with more than 15 years of experience in engineering leadership and product development.",
    he: "הכירו את אור דלבסקי, מייסד ORDEL, עם יותר מ-15 שנות ניסיון בהובלת צוותי פיתוח ובבניית מוצרים בתפקידי CTO וסמנכ״ל מו״פ.",
  },
  contact: {
    en: "Contact Or Delevski at ORDEL about a website, AI automation or a new product. Use the contact form, email or WhatsApp.",
    he: "אפשר לפנות לאור דלבסקי ב-ORDEL על אתר, אוטומציית AI או מוצר חדש דרך טופס יצירת הקשר, מייל או WhatsApp.",
  },
} satisfies Record<string, Record<Locale, string>>;

type CoreKey = keyof typeof descriptions;
export const CORE_PATHS = nav.items.map(({ href }) => href);

export function corePage(locale: Locale, key: CoreKey) {
  const { href } = nav.items.find((item) => item.key === key)!;
  const dict = getDictionary(locale);
  const name = dict.nav[key];
  return { path: href, name, description: descriptions[key][locale] };
}

export function coreMetadata(locale: Locale, key: CoreKey): Metadata {
  const { path, name, description } = corePage(locale, key);
  const title = `${name} | ORDEL`;
  return {
    title: { absolute: title }, description, alternates: localeAlternates(locale, path),
    openGraph: { title, description, siteName: "ORDEL", type: "website", images: ["/og.jpg"] },
    twitter: { title, description, card: "summary_large_image", images: ["/og.jpg"] },
  };
}
