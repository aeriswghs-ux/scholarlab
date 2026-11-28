import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Vercel injects its own deployment URL; prefer an explicit SITE_URL when set.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

const site = process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : 'https://scholarlab-edu.github.io');

export default defineConfig({
  // Defaults to GitHub Pages; Vercel and other hosts override via SITE_URL/BASE.
  site,
  base: process.env.BASE ?? '/',
  integrations: [
    mdx({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    react(),
    sitemap({
      // Stable crawl hints: course hubs matter most, then lessons, then docs.
      serialize(item) {
        const path = new URL(item.url).pathname;
        const isLesson = path.startsWith('/lessons/');
        const isCourse = path.startsWith('/courses/');
        return {
          ...item,
          changefreq: isLesson ? 'monthly' : 'weekly',
          priority: path === '/' ? 1 : isCourse ? 0.9 : isLesson ? 0.7 : 0.5,
          lastmod: new Date().toISOString(),
        };
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
