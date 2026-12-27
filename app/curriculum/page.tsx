import { ToolJsonLd } from '@/components/json-ld';
import { createPageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import { CurriculumClient } from './CurriculumClient';
import curriculumData from './semester-wise.json';

export const metadata: Metadata = createPageMetadata('curriculum');

export default function CurriculumPage() {
  return (
    <>
      <ToolJsonLd page="curriculum" />
      <CurriculumClient curriculum={curriculumData} />
    </>
  );
}
