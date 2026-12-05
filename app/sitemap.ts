import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.APP_URL || 'https://mahadushshaikhidris.edu.bd';
  const routes = [
    '',
    '/about',
    '/about/mission-vision',
    '/about/leadership',
    '/about/teachers',
    '/academics',
    '/academics/programs/nurani',
    '/academics/programs/nazera',
    '/academics/programs/hifz-08para',
    '/academics/programs/hifz-18para',
    '/academics/programs/hifz-30para',
    '/academics/programs/hifz-revision',
    '/academics/programs/madani-nesab-1st',
    '/academics/programs/madani-nesab-2nd',
    '/academics/programs/madani-nesab-3rd',
    '/academics/calendar',
    '/academics/results',
    '/admission',
    '/campus-life',
    '/campus-life/residential',
    '/campus-life/events',
    '/campus-life/gallery',
    '/resources',
    '/resources/downloads',
    '/resources/faq',
    '/contact',
    '/contact/location',
    '/contact/form',
    '/privacy',
    '/terms',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
