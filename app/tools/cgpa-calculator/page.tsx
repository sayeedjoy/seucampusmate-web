import { ToolJsonLd } from '@/components/json-ld';
import { ToolFaq } from '@/components/tool-faq';
import { ToolPage } from '@/components/tools/kit';
import { cgpaFaq } from '@/lib/faqs';
import { createPageMetadata } from '@/lib/metadata';
import CgpaCalculator from './CgpaCalculator';

export const metadata = createPageMetadata('cgpaCalculator');

export default function CGPACalculatorPage() {
  return (
    <ToolPage
      title="CGPA calculator"
      text="Add your courses with their credits and grades. Your Cumulative Grade Point Average updates as you go."
    >
      <ToolJsonLd page="cgpaCalculator" faq={cgpaFaq} />
      <CgpaCalculator />
      <ToolFaq items={cgpaFaq} />
    </ToolPage>
  );
}
