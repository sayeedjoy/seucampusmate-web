import { ToolJsonLd } from '@/components/json-ld';
import { createPageMetadata } from "@/lib/metadata";
import ResumeBuilder from "@/components/resume-builder/ResumeBuilder";

export const metadata = createPageMetadata("resumeBuilder");

export default function ResumeBuilderPage() {
  return (
    <>
      <ToolJsonLd page="resumeBuilder" />
      <ResumeBuilder />
    </>
  );
}
