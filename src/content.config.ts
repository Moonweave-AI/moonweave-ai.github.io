import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const localizedDocument = (lang: string) => defineCollection({
  loader: glob({
    base: `./src/content/${lang}`,
    pattern: "**/*.{md,mdx}",
    generateId: ({ entry }) => entry
  }),
  schema: z.object({
    contentType: z.enum(["moonlog", "research", "policy"]),
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    readingMinutes: z.number().int().positive().default(4),
    featured: z.boolean().default(false),
    cover: z.string().optional(),
    localeAlt: z
      .object({
        en: z.string().optional(),
        zh: z.string().optional(),
        ja: z.string().optional()
      })
      .optional(),
    related: z.array(z.string()).default([]),
    status: z.enum(["seed", "draft", "published", "archived"]).default("published"),
    draft: z.boolean().default(false)
  })
});

const media = defineCollection({
  loader: glob({ base: "./src/content/media", pattern: "**/*.json" }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(["original", "licensed", "reference", "restricted"]),
    creator: z.string(),
    license: z.string(),
    sourceUrl: z.url().optional(),
    usageScope: z.string(),
    synthetic: z.boolean().default(false),
    localeAlt: z.object({
      en: z.string(),
      zh: z.string(),
      ja: z.string()
    })
  })
});

const repositories = defineCollection({
  loader: glob({ base: "./src/content/repositories", pattern: "**/*.json" }),
  schema: z.object({
    name: z.string(),
    status: z.enum(["planned", "prototype", "active", "archived"]),
    domain: z.enum(["runtime", "memory", "affect", "voice", "avatar", "embodiment", "eval", "site"]),
    url: z.url().optional()
  })
});

const roadmap = defineCollection({
  loader: glob({ base: "./src/content/roadmap", pattern: "**/*.json" }),
  schema: z.object({
    year: z.number(),
    phase: z.string(),
    moon: z.string(),
    theme: z.string(),
    goals: z.array(z.string()),
    nonGoals: z.array(z.string()),
    deliverables: z.array(z.string())
  })
});

export const collections = {
  en: localizedDocument("en"),
  zh: localizedDocument("zh"),
  ja: localizedDocument("ja"),
  media,
  repositories,
  roadmap
};
