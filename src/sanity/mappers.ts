import type { Locale } from "@/i18n/config";
import type { PortableTextBlock } from "./portable-text";
import {
  isBlogHeading,
  sanitizeBlogPost,
  type BlogContentBlock,
  type BlogDetailBlock,
  type BlogPost,
  type BlogTextLink,
} from "@/data/blogs";
import { SERVICES, type ServicePageData } from "@/data/services";
import { resolveImageUrl } from "./image";
import type {
  SanityAboutPageDoc,
  SanityBlogDoc,
  SanityContactPageDoc,
  SanityFaqDoc,
  SanityHomepageDoc,
  SanityServiceDoc,
  SanitySiteSettingsDoc,
} from "./queries";

const HEADING_STYLE_LEVEL: Record<string, BlogContentBlock["headingLevel"]> = {
  h1: 2,
  h2: 2,
  h3: 3,
  h4: 4,
};

const SITE_ORIGIN = /^https?:\/\/(?:www\.)?inkspilled\.ae(?=\/|$)/i;
const SAFE_HREF = /^(?:https?:\/\/|mailto:|tel:|\/|#)/i;

/** Linked phrases of a block; links to this site become relative paths. */
function portableTextLinks(block: PortableTextBlock): BlogTextLink[] {
  return (block.children || []).flatMap((child) => {
    const link = block.markDefs?.find(
      (def) => def._type === "link" && def._key && child.marks?.includes(def._key),
    );
    const text = child.text?.trim();
    const href = link?.href?.trim();
    if (!text || !href || !SAFE_HREF.test(href)) return [];
    return [{ text, href: href.replace(SITE_ORIGIN, "") || "/" }];
  });
}

function portableTextToBlocks(
  blocks: PortableTextBlock[] | undefined,
): BlogContentBlock[] {
  if (!blocks?.length) return [];

  return blocks.flatMap((block): BlogContentBlock[] => {
    if (block._type === "image") {
      const image = resolveImageUrl(block);
      if (!image) return [];

      return [
        {
          text: "",
          image,
          alt: block.alt || "",
          caption: block.caption || "",
        },
      ];
    }

    if (block._type !== "block" || !Array.isArray(block.children)) {
      return [];
    }

    const text = block.children
      .map((child) => ("text" in child ? String(child.text) : ""))
      .join("")
      .trim();

    if (!text) return [];

    const linked = portableTextLinks(block);
    const links = linked.length ? linked : undefined;

    const list =
      block.listItem === "bullet" || block.listItem === "number"
        ? block.listItem
        : undefined;

    if (list) {
      return [{ text, list, links }];
    }

    const headingLevel = HEADING_STYLE_LEVEL[block.style || ""];
    const heading = Boolean(headingLevel) || isBlogHeading(text);

    return [
      {
        text,
        links,
        heading,
        headingLevel: heading ? headingLevel || 2 : undefined,
      },
    ];
  });
}

function formatPublishedDate(value?: string, locale: Locale = "en"): string {
  if (!value) return "";

  return new Date(value).toLocaleDateString(locale === "ar" ? "ar-AE" : "en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function mapSanityService(doc: SanityServiceDoc): ServicePageData {
  const fallback = SERVICES.find((service) => service.slug === doc.slug);

  return {
    slug: doc.slug,
    title: doc.title || fallback?.title || "",
    eyebrow: doc.eyebrow || fallback?.eyebrow || "",
    summary: doc.summary || fallback?.summary || "",
    intro: fallback?.intro,
    offeringsEyebrow: fallback?.offeringsEyebrow || "THE CRAFT",
    offeringsTitle:
      fallback?.offeringsTitle || "We don't decorate brands. We give them a spine.",
    accent: doc.accent || fallback?.accent || "#dc5c52",
    image:
      resolveImageUrl(doc.image, doc.imagePath) ||
      fallback?.image ||
      "/services/inkspilled-brand-and-design-dubai.png",
    backgroundImage:
      resolveImageUrl(doc.backgroundImage, doc.backgroundImagePath) ||
      resolveImageUrl(doc.image, doc.imagePath) ||
      fallback?.backgroundImage ||
      "/services/inkspilled-brand-and-design-dubai.png",
    heroVideo: fallback?.heroVideo || "/videos/services/branding-design.mp4",
    items: (doc.items || []).length
      ? (doc.items || []).map((item) => ({
          title: item.title,
          description: item.description || "",
        }))
      : fallback?.items || [],
  };
}

export function mapSanityBlogPost(
  doc: SanityBlogDoc,
  locale: Locale = "en",
): BlogPost {
  const blocks = portableTextToBlocks(doc.body);
  const detailBlocks: BlogDetailBlock[] = [];

  for (const row of doc.mediaRows || []) {
    if (row._type === "blogCarousel") {
      const slides = (row.slides || [])
        .map((slide) => ({
          src: resolveImageUrl(slide.image, slide.imagePath),
          alt: slide.alt || "",
        }))
        .filter((slide) => slide.src);

      if (slides.length) {
        detailBlocks.push({
          type: "carousel",
          title: row.title || undefined,
          slides,
        });
      }
      continue;
    }

    const text = row.text || "";
    const image = resolveImageUrl(row.image, row.imagePath);
    if (!text.trim() && !image) continue;

    detailBlocks.push({
      type: "mediaRow",
      text,
      image,
    });
  }

  return sanitizeBlogPost({
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt || "",
    // Keep empty when no asset/path so the details page can go full-width text.
    image: resolveImageUrl(doc.image, doc.imagePath),
    detailBlocks,
    category: doc.category || "Studio Notes",
    date: formatPublishedDate(doc.publishedAt, locale),
    readTime: doc.readTime || "5 min read",
    author: doc.author || "Inkspilled Studio",
    content: blocks.length > 0 ? blocks : [{ text: doc.excerpt || "", heading: false }],
  });
}

export function mapSanityBlogPosts(
  docs: SanityBlogDoc[] | null | undefined,
  locale: Locale = "en",
) {
  if (!docs?.length) return [];

  return docs.flatMap((doc) => {
    try {
      const post = mapSanityBlogPost(doc, locale);
      return post.slug ? [post] : [];
    } catch {
      return [];
    }
  });
}

export function mapSanityFaq(doc: SanityFaqDoc) {
  return {
    question: doc.question,
    answer: doc.answer,
  };
}

export type AboutPageContentData = {
  eyebrow: string;
  title: string;
  intro: string;
  storyEyebrow: string;
  storyTitle: string;
  storyParagraphs: string[];
  valuesEyebrow: string;
  valuesTitle: string;
  values: { title: string; copy: string }[];
  stats: { value: string; label: string }[];
  ctaTitle: string;
  ctaCopy: string;
  ctaButtonLabel: string;
};

export type ContactOffice = {
  label: string;
  company: string;
  lines: string[];
  phone?: string;
  mapHref?: string;
};

export type ContactPageContentData = {
  eyebrow: string;
  title: string;
  intro: string;
  metaPills: string[];
  formTitle: string;
  formIntro: string;
  statsEyebrow: string;
  statsTitle: string;
  stats: { value: string; label: string }[];
  locationTitle: string;
  locationIntro: string;
  officeLabel: string;
  officeCompany: string;
  officeLines: string[];
  offices: ContactOffice[];
  officeHours: string;
  careersTitle: string;
  careersCopy: string;
  careersButtonLabel: string;
};

export type HomepageContentData = {
  heroHeadlineTop: string;
  heroHeadlines: string[];
  heroTagline: string;
  heroButtonLabel: string;
  brandTitle: string;
  brandCopy: string;
  whoWeAreCopy: string;
  letsTalkCopy: string;
  letsTalkButtonLabel: string;
  blogSectionEyebrow: string;
  blogSectionTitle: string;
};

export type SiteSettingsData = {
  siteTitle: string;
  siteDescription: string;
  contactEmail: string;
  phoneMobile: string;
  phoneOffice: string;
  address: string;
  location: string;
  navAboutLabel: string;
  navServicesLabel: string;
  navBlogLabel: string;
  navContactLabel: string;
  footerTagline: string;
  footerQuickLinksHeading: string;
  footerServicesHeading: string;
  footerCopyright: string;
  socialLinks: { label: string; href: string }[];
  footerLinksLeft: { label: string; href: string }[];
  footerLinksRight: { label: string; href: string }[];
  budgetOptions: string[];
};

function preferLocalized(
  value: string | undefined,
  fallback: string,
  locale: Locale,
) {
  const text = value?.trim();
  if (!text) return fallback;
  if (locale === "ar" && !/[\u0600-\u06FF]/.test(text)) return fallback;
  return text;
}

export function mapSanityAboutPage(
  doc: SanityAboutPageDoc | null,
  fallback: AboutPageContentData,
  locale: Locale = "en",
): AboutPageContentData {
  if (!doc) return fallback;

  const storyParagraphs =
    doc.storyParagraphs?.length &&
    (locale !== "ar" || doc.storyParagraphs.every((paragraph) => /[\u0600-\u06FF]/.test(paragraph)))
      ? doc.storyParagraphs
      : fallback.storyParagraphs;

  const values =
    doc.values?.length &&
    (locale !== "ar" || doc.values.every((value) => /[\u0600-\u06FF]/.test(value.title)))
      ? doc.values.map((value) => ({
          title: value.title,
          copy: preferLocalized(value.copy, "", locale),
        }))
      : fallback.values;

  const stats =
    doc.stats?.length &&
    (locale !== "ar" ||
      doc.stats.every((stat) => /[\u0600-\u06FF]/.test(stat.label)))
      ? doc.stats
      : fallback.stats;

  return {
    eyebrow: preferLocalized(doc.eyebrow, fallback.eyebrow, locale),
    title: preferLocalized(doc.title, fallback.title, locale),
    intro: preferLocalized(doc.intro, fallback.intro, locale),
    storyEyebrow: preferLocalized(doc.storyEyebrow, fallback.storyEyebrow, locale),
    storyTitle: preferLocalized(doc.storyTitle, fallback.storyTitle, locale),
    storyParagraphs,
    valuesEyebrow: preferLocalized(doc.valuesEyebrow, fallback.valuesEyebrow, locale),
    valuesTitle: preferLocalized(doc.valuesTitle, fallback.valuesTitle, locale),
    values,
    stats,
    ctaTitle: preferLocalized(doc.ctaTitle, fallback.ctaTitle, locale),
    ctaCopy: preferLocalized(doc.ctaCopy, fallback.ctaCopy, locale),
    ctaButtonLabel: preferLocalized(
      doc.ctaButtonLabel,
      fallback.ctaButtonLabel,
      locale,
    ),
  };
}

export function mapSanityContactPage(
  doc: SanityContactPageDoc | null,
  fallback: ContactPageContentData,
  locale: Locale = "en",
): ContactPageContentData {
  if (!doc) return fallback;

  const metaPills =
    doc.metaPills?.length &&
    (locale !== "ar" || doc.metaPills.every((pill) => /[\u0600-\u06FF]/.test(pill)))
      ? doc.metaPills
      : fallback.metaPills;

  const officeLines =
    doc.officeLines?.length &&
    (locale !== "ar" ||
      doc.officeLines.every((line) => /[\u0600-\u06FF]/.test(line)))
      ? doc.officeLines
      : fallback.officeLines;

  const stats =
    doc.stats?.length &&
    (locale !== "ar" ||
      doc.stats.every((stat) => /[\u0600-\u06FF]/.test(stat.label)))
      ? doc.stats
      : fallback.stats;

  return {
    eyebrow: preferLocalized(doc.eyebrow, fallback.eyebrow, locale),
    title: preferLocalized(doc.title, fallback.title, locale),
    intro: preferLocalized(doc.intro, fallback.intro, locale),
    metaPills,
    formTitle: preferLocalized(doc.formTitle, fallback.formTitle, locale),
    formIntro: preferLocalized(doc.formIntro, fallback.formIntro, locale),
    statsEyebrow: preferLocalized(doc.statsEyebrow, fallback.statsEyebrow, locale),
    statsTitle: preferLocalized(doc.statsTitle, fallback.statsTitle, locale),
    stats,
    locationTitle: preferLocalized(
      doc.locationTitle,
      fallback.locationTitle,
      locale,
    ),
    locationIntro: preferLocalized(
      doc.locationIntro,
      fallback.locationIntro,
      locale,
    ),
    officeLabel: preferLocalized(doc.officeLabel, fallback.officeLabel, locale),
    officeCompany: preferLocalized(
      doc.officeCompany,
      fallback.officeCompany,
      locale,
    ),
    officeLines,
    offices: fallback.offices,
    officeHours: preferLocalized(doc.officeHours, fallback.officeHours, locale),
    careersTitle: preferLocalized(doc.careersTitle, fallback.careersTitle, locale),
    careersCopy: preferLocalized(doc.careersCopy, fallback.careersCopy, locale),
    careersButtonLabel: preferLocalized(
      doc.careersButtonLabel,
      fallback.careersButtonLabel,
      locale,
    ),
  };
}

export function mapSanityHomepage(
  doc: SanityHomepageDoc | null,
  fallback: HomepageContentData,
): HomepageContentData {
  if (!doc) return fallback;

  return {
    heroHeadlineTop: doc.heroHeadlineTop || fallback.heroHeadlineTop,
    heroHeadlines: doc.heroHeadlines?.length
      ? doc.heroHeadlines
      : fallback.heroHeadlines,
    heroTagline: doc.heroTagline || fallback.heroTagline,
    heroButtonLabel: doc.heroButtonLabel || fallback.heroButtonLabel,
    brandTitle: doc.brandTitle || fallback.brandTitle,
    brandCopy: doc.brandCopy || fallback.brandCopy,
    whoWeAreCopy: doc.whoWeAreCopy || fallback.whoWeAreCopy,
    letsTalkCopy: doc.letsTalkCopy || fallback.letsTalkCopy,
    letsTalkButtonLabel:
      doc.letsTalkButtonLabel || fallback.letsTalkButtonLabel,
    blogSectionEyebrow: doc.blogSectionEyebrow || fallback.blogSectionEyebrow,
    blogSectionTitle: doc.blogSectionTitle || fallback.blogSectionTitle,
  };
}

export function mapSanitySiteSettings(
  doc: SanitySiteSettingsDoc | null,
  fallback: SiteSettingsData,
): SiteSettingsData {
  if (!doc) return fallback;

  return {
    siteTitle: doc.siteTitle || fallback.siteTitle,
    siteDescription: doc.siteDescription || fallback.siteDescription,
    contactEmail: fallback.contactEmail,
    phoneMobile: doc.phoneMobile || fallback.phoneMobile,
    phoneOffice: doc.phoneOffice || fallback.phoneOffice,
    address: doc.address || fallback.address,
    location: doc.location || fallback.location,
    navAboutLabel: doc.navAboutLabel || fallback.navAboutLabel,
    navServicesLabel: doc.navServicesLabel || fallback.navServicesLabel,
    navBlogLabel: doc.navBlogLabel || fallback.navBlogLabel,
    navContactLabel: doc.navContactLabel || fallback.navContactLabel,
    footerTagline: doc.footerTagline || fallback.footerTagline,
    footerQuickLinksHeading:
      doc.footerQuickLinksHeading || fallback.footerQuickLinksHeading,
    footerServicesHeading:
      doc.footerServicesHeading || fallback.footerServicesHeading,
    footerCopyright: doc.footerCopyright || fallback.footerCopyright,
    socialLinks: doc.socialLinks?.length ? doc.socialLinks : fallback.socialLinks,
    footerLinksLeft: doc.footerLinksLeft?.length
      ? doc.footerLinksLeft
      : fallback.footerLinksLeft,
    footerLinksRight: doc.footerLinksRight?.length
      ? doc.footerLinksRight
      : fallback.footerLinksRight,
    budgetOptions:
      doc.budgetOptions?.length ? doc.budgetOptions : fallback.budgetOptions,
  };
}
