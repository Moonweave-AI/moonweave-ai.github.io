import { defineCollection, z } from "astro:content";

const localizedDocument = defineCollection({
  type: "content",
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
  type: "data",
  schema: z.object({
    title: z.string(),
    kind: z.enum(["original", "licensed", "reference", "restricted"]),
    creator: z.string(),
    license: z.string(),
    sourceUrl: z.string().url().optional(),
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
  type: "data",
  schema: z.object({
    name: z.string(),
    status: z.enum(["planned", "prototype", "active", "archived"]),
    domain: z.enum(["runtime", "memory", "affect", "voice", "avatar", "embodiment", "eval", "site"]),
    url: z.string().url().optional()
  })
});

const roadmap = defineCollection({
  type: "data",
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
  en: localizedDocument,
  zh: localizedDocument,
  ja: localizedDocument,
  media,
  repositories,
  roadmap
};
