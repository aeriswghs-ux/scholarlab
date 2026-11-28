import type { APIRoute } from 'astro';

/** Generated at build time so the sitemap URL follows SITE_URL / Vercel. */
export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL('https://scholarlab-edu.github.io')).href.replace(/\/$/, '');
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${base}/sitemap-index.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
