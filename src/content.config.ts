import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    taglineEn: z.string().optional(),
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'dạng owner/name'),
    status: z.enum(['active', 'beta', 'archived']).default('active'),
    stack: z.array(z.string()).default([]),
    order: z.number().default(100),
    screenshots: z.array(z.string()).default([]),
    // Điền demoUrl là trang /try/<slug> tự xuất hiện (Phase 2).
    demoUrl: z.string().url().optional(),
    homepage: z.string().url().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, blog };
