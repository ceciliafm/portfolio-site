// Case studies: markdown files in /content/case-studies, synced from Notion
// by scripts/sync-case-studies.mjs. The build reads only these files.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const image = z.object({
  src: z.string(),
  width: z.number(),
  height: z.number(),
  alt: z.string().default(''),
  widths: z.array(z.number()).optional(),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/case-studies' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    oneLiner: z.string().default(''),
    tldr: z.string().default(''),
    tags: z.array(z.string()).default([]),
    client: z.string().default(''),
    role: z.string().default(''),
    years: z.string().default(''),
    markets: z.string().default(''),
    keyStats: z.array(z.object({ value: z.string(), label: z.string().default('') })).default([]),
    seoTitle: z.string().default(''),
    metaDescription: z.string().default(''),
    claimsCheck: z.string().default(''),
    status: z.string().default(''),
    priority: z.number().nullable().default(99),
    publishedAt: z.string().default(''),
    updatedAt: z.string().default(''),
    heroImage: image.optional(),
    images: z.array(image).default([]),
  }),
});

export const collections = { caseStudies };
