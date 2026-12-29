import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/api';

const STATIC_ROUTES = [
  '',
  '/about',
  '/skills',
  '/projects',
  '/experience',
  '/education',
  '/achievements',
  '/gallery',
  '/contact',
  '/privacy-policy',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${appUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/projects' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const { data: projects } = await getProjects({ page: 1, limit: 100 });
  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${appUrl}/projects/${project.slug}`,
    lastModified: new Date(project.updatedAt || now),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticEntries, ...projectEntries];
}
