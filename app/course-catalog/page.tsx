import { ToolJsonLd } from '@/components/json-ld';
import { createPageMetadata } from '@/lib/metadata';
import courseData from './catalog.json';
import { CourseCatalogClient } from './CourseCatalogClient';
import { type CatalogData } from './types';

export const metadata = createPageMetadata('courseCatalog');

export default function CourseCatalogPage() {
  return (
    <>
      <ToolJsonLd page="courseCatalog" />
      <CourseCatalogClient data={courseData as CatalogData} />
    </>
  );
}
