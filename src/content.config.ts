import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      featured: z.boolean().default(false),
      /** Full case-study title (H1). */
      title: z.string(),
      /** Short name used in compact lists and the command palette. */
      shortTitle: z.string(),
      /** Punchy headline used on the homepage card. */
      cardTitle: z.string(),
      category: z.string(),
      context: z.string(),
      origin: z.string().optional(),
      summary: z.string(),
      lead: z.string(),
      description: z.string(),
      meta: z.object({ context: z.string(), role: z.string(), output: z.string() }),
      signal: z.string().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      tags: z.array(z.string()),
      stack: z.array(z.string()),
      github: z.string().url().optional(),
      privateCode: z.boolean().default(false),
      /** Hue (0-360) used for the per-project glow. */
      hue: z.number().default(232),
      side: z.array(z.object({ label: z.string(), body: z.string() })).default([]),
    }),
});

export const collections = { projects };
