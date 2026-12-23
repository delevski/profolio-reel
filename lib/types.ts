export interface SiteConfig {
  name: string;
  brand: string;
  tagline: string[];
  subtitle: string;
  badges: string[];
  cta: { label: string; href: string };
  ctaSecondary?: { label: string; href: string };
  cv: { label: string; href: string; filename: string };
  contact: {
    email: string;
    phone: string;
    location: string;
    birthDate?: string;
  };
  experience: {
    title: string;
    company: string;
    period: string;
    bullets: string[];
    stack: string[];
  }[];
  about: {
    bio: string[];
    highlights: { title: string; description: string }[];
  };
  social: { platform: string; handle: string; href: string }[];
}

export interface LocalizedString {
  en: string;
  he: string;
}

export interface Project {
  localizedName?: LocalizedString;
  slug: string;
  name: string;
  description: LocalizedString;
  stars: number;
  featured?: boolean;
  category?: string;
  stack: string[];
  href?: string;
  demoUrl?: string;
  playStoreUrl?: string;
  imageUrl?: string;
}

export interface ProjectView extends Omit<Project, "description"> {
  description: string;
}

export interface App {
  localizedName?: LocalizedString;
  slug: string;
  name: string;
  description: LocalizedString;
  tagline: LocalizedString;
  stack: string[];
  href: string;
  preview?: string;
}

export interface AppView extends Omit<App, "description" | "tagline"> {
  description: string;
  tagline: string;
}

export interface Video {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  href: string;
}

export interface Testimonial {
  id: string;
  name: LocalizedString;
  role: LocalizedString;
  company?: string;
  quote: LocalizedString;
  relation: LocalizedString;
  date?: string;
  featured?: boolean;
  href?: string;
}

export interface TestimonialView
  extends Omit<Testimonial, "name" | "role" | "quote" | "relation"> {
  name: string;
  role: string;
  quote: string;
  relation: string;
}

/** Stored in content/trends.json and written by the daily pipeline. */
export interface TrendRecord {
  id: string;
  title: string;
  source: string;
  description: LocalizedString;
  href: string;
  stars?: number;
  imageUrl?: string;
}

/** API / UI shape — description is already localized. */
export interface Trend {
  id: string;
  title: string;
  source: string;
  description: string;
  href: string;
  stars?: number;
  imageUrl?: string;
}

/** One day of the "Daily AI Trends" pipeline: content/ai-trends/YYYY-MM-DD.json */
export interface TrendDigestFile {
  date: string; // YYYY-MM-DD
  /** The blog post written for the most important new trend of the day (if any). */
  trendOfTheDay?: {
    slug: string; // content/blog/<slug>.mdx (or Supabase auto_posts)
    title: string;
    titleHe?: string;
    excerpt: string;
    excerptHe?: string;
    sourceHref: string;
    /** Cover image path under /public (e.g. /blog/ai-trends/<slug>.webp). */
    image?: string;
    imageAlt?: string;
  } | null;
  items: {
    id: string;
    source: "github" | "huggingface";
    title: string;
    href: string;
    stars?: number | null;
    /** GitHub: primary language. */
    language?: string;
    /** Hugging Face: pipeline tag. */
    tag?: string;
    /** Hugging Face: downloads. */
    downloads?: number;
    imageUrl?: string | null;
    summary: { en?: string; he?: string };
  }[];
}

export interface TrendDigestItem {
  id: string;
  source: "github" | "huggingface";
  title: string;
  href: string;
  stars?: number | null;
  language?: string;
  tag?: string;
  downloads?: number;
  imageUrl?: string | null;
  summary: string;
}

/** UI shape — text already localized. */
export interface TrendDigest {
  date: string;
  trendOfTheDay: {
    slug: string;
    title: string;
    excerpt: string;
    sourceHref: string;
    image?: string;
    imageAlt?: string;
  } | null;
  items: TrendDigestItem[];
}

export interface MdxDoc {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  updatedAt?: string;
  readTime: string;
  tags: string[];
  lang: string;
  featured?: boolean;
  isNew?: boolean;
  difficulty?: string;
  category?: string;
  emoji?: string;
  content: string;
  imageUrl?: string;
  imageAlt?: string;
  /** "ai" (generated illustration), "generated" (branded cover drawn in code) or "source". */
  coverKind?: string;
  sourceHref?: string;
}
