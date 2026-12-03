import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin-new', '/settings', '/my-favorite', '/my-submissions'],
      },
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/admin-new', '/settings', '/my-favorite', '/my-submissions'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: ['/admin-new', '/settings', '/my-favorite', '/my-submissions'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: ['/admin-new', '/settings', '/my-favorite', '/my-submissions'],
      },
      {
        userAgent: 'Googlebot-Extended',
        allow: '/',
        disallow: ['/admin-new', '/settings', '/my-favorite', '/my-submissions'],
      },
      // Meta AI crawlers: ~136k requests/month, pushing us past the Vercel CDN tier
      {
        userAgent: ['meta-webindexer', 'meta-externalagent'],
        disallow: '/',
      },
    ],
    sitemap: 'https://www.stellar-zone.com/sitemap.xml',
  };
}
