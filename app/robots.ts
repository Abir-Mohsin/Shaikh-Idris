import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.APP_URL || 'https://mahadushshaikhidris.edu.bd';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/portal'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
