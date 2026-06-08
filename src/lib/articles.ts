import { getCollection } from "astro:content";
import type { Locale } from "@/i18n/site";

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
  const entries = await getCollection(locale, ({ data }) => data.contentType === kind && !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function articleYear(entry: { data: { date: Date } }): string {
  return String(entry.data.date.getFullYear());
}

export function formatDate(locale: Locale, date: Date): string {
  const formatter = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : locale === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  return formatter.format(date);
}
