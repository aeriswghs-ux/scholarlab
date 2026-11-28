import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const courses = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/courses' }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    subject: z.enum(['mathematics', 'physics', 'chemistry', 'biology', 'environmental-science', 'statistics', 'history', 'english', 'arts', 'world-languages', 'social-science', 'engineering', 'research', 'economics', 'computer-science', 'sat-prep']),
    tagline: z.string(),
    description: z.string(),
    level: z.string().optional(),
    provisional: z.boolean().default(false),
    cedLink: z.string().url().optional(),
    units: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        weighting: z.string().nullish(),
        topics: z.array(
          z.object({
            id: z.string(),
            title: z.string().optional(),
            lesson: z.string().optional(),
          })
        ),
      })
    ),
    resources: z
      .array(z.object({ label: z.string(), url: z.string().url(), type: z.string() }))
      .default([]),
  }),
});

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    course: z.string(),
    unit: z.string(),
    topics: z.array(z.string()),
    objectives: z.array(z.string()),
    prerequisites: z.array(z.string()).default([]),
    essentialQuestion: z.string(),
    difficulty: z.enum(['introductory', 'core', 'advanced']),
    simulation: z.string().optional(),
    masteryCheck: z.string(),
    references: z.array(
      z.object({
        label: z.string(),
        url: z.string().url(),
        note: z.string().optional(),
      })
    ),
    order: z.number().default(0),
  }),
});

export const collections = { courses, lessons };
