import { ToolJsonLd } from '@/components/json-ld';
import { MarksTracker } from '@/components/marks-tracker';
import { ToolPage } from '@/components/tools/kit';
import { createPageMetadata } from '@/lib/metadata';

export const metadata = createPageMetadata('assessmentTracking');

export default function AssessmentTrackingPage() {
  return (
    <>
      <ToolJsonLd page="assessmentTracking" />
      <ToolPage
        title="Assessment tracker"
        text="Enter your marks so far and see what you need on the final for the grade you want."
      >
        <MarksTracker />
      </ToolPage>
    </>
  );
}
