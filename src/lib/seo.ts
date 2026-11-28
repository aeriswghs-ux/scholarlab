/**
 * Shared SEO helpers: deterministic titles, descriptions, and Schema.org
 * JSON-LD. Static output only — nothing here runs at request time.
 */

export const SITE_NAME = 'ScholarLab';
export const SITE_TAGLINE = 'Free AP lessons, notes, and practice questions';
export const REPO_URL = 'https://github.com/aeriswghs-ux/scholarlab';
export const FALLBACK_SITE = 'https://scholarlab-edu.github.io';

type JsonLd = Record<string, unknown>;

/** Absolute URL for a site-relative path, tolerant of a missing Astro.site. */
export function absoluteUrl(path: string, site?: URL): string {
  return new URL(path, site ?? FALLBACK_SITE).href;
}

/** Trim text to a search-snippet-friendly length on a word boundary. */
export function clip(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : max - 1).trimEnd()}…`;
}

/** Course-agnostic keyword phrases reused across metadata. */
export function courseKeywords(courseTitle: string): string[] {
  return [
    courseTitle,
    `${courseTitle} lessons`,
    `${courseTitle} notes`,
    `${courseTitle} practice questions`,
    `${courseTitle} study guide`,
    `${courseTitle} exam review`,
    `free ${courseTitle} course`,
  ];
}

export function organizationJsonLd(siteUrl: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl,
    logo: new URL('favicon.svg', siteUrl).href,
    sameAs: [REPO_URL],
  };
}

export function websiteJsonLd(siteUrl: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: siteUrl,
    description:
      'Free, open-source AP lessons, course notes, and practice questions with worked examples and local-first privacy.',
    inLanguage: 'en',
    publisher: { '@type': 'Organization', name: SITE_NAME, url: siteUrl },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function courseJsonLd(input: {
  name: string;
  description: string;
  url: string;
  siteUrl: string;
  lessonCount: number;
  level?: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: 'en',
    isAccessibleForFree: true,
    numberOfCredits: input.lessonCount,
    educationalLevel: input.level,
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: input.siteUrl,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: 'PT1H',
    },
  };
}

export function lessonJsonLd(input: {
  title: string;
  description: string;
  url: string;
  courseName: string;
  courseUrl: string;
  difficulty: string;
  topics: string[];
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: input.title,
    description: input.description,
    url: input.url,
    inLanguage: 'en',
    isAccessibleForFree: true,
    learningResourceType: 'Lesson',
    educationalLevel: input.difficulty,
    teaches: input.topics,
    isPartOf: {
      '@type': 'Course',
      name: input.courseName,
      url: input.courseUrl,
    },
  };
}

export function itemListJsonLd(items: { name: string; url: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
