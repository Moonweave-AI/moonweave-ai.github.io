import { getCollection } from "astro:content";
import { locales, type Locale } from "@/i18n/site";

export type ArticleTranslations = Partial<Record<Locale, string>>;

export type ArticleKind = "research" | "moonlog";
export type ArticleEntry = Awaited<ReturnType<typeof getArticles>>[number];

export function articleSlug(entry: { id: string }): string {
  const leaf = entry.id.split("/").pop() ?? entry.id;
  return leaf.replace(/\.(md|mdx)$/i, "");
}

export function articleHref(locale: Locale, entry: { id: string; data: { contentType: string } }): string {
  return `/${locale}/${entry.data.contentType}/${articleSlug(entry)}/`;
}

export async function getArticles(locale: Locale, kind: ArticleKind) {
  const entries = await getCollection(
    locale,
    ({ data }) => data.contentType === kind && !data.draft && data.status !== "draft"
  );
  return entries.sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id, "en")
  );
}

// A translation may be published later or with a different filename.
// Only link to entries that are also emitted by getStaticPaths.
export async function articleTranslations(entry: ArticleEntry, kind: ArticleKind) {
  const paths: ArticleTranslations = {};
  for (const lang of locales) {
    const slug = entry.data.localeAlt?.[lang] || articleSlug(entry);
    const entries = await getArticles(lang, kind);
    if (entries.some((other) => articleSlug(other) === slug)) paths[lang] = kind + "/" + slug;
  }
  return paths;
}

export function articleYear(entry: { data: { date: Date } }): string {
  return String(entry.data.date.getUTCFullYear());
}

export function formatDate(locale: Locale, date: Date): string {
  const formatter = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : locale === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
  return formatter.format(date);
}
