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
    sitemap(),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
