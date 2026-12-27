import type { MetadataRoute } from 'next';
import { pageMetadata, type PageMetadataKey } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

/** Pages that still say "coming soon". Remove a key once its tool ships. */
const UNFINISHED = new Set<PageMetadataKey>([
  'attendanceCalculator',
  'facultyInfo',
  'campusInfo',
  'importantContacts',
  'portalsLinks',
]);

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(pageMetadata) as PageMetadataKey[])
    .filter((key) => !UNFINISHED.has(key))
    .map((key) => {
      const { path } = pageMetadata[key];
      return { url: path === '/' ? siteConfig.url : `${siteConfig.url}${path}` };
    });
}
