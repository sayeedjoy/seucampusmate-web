import { ToolJsonLd } from '@/components/json-ld';
import { ToolFaq } from '@/components/tool-faq';
import { ToolPage } from '@/components/tools/kit';
import { tuitionFaq } from '@/lib/faqs';
import { createPageMetadata } from '@/lib/metadata';
import TuitionCalculator from './tuition-calculator';

export const metadata = createPageMetadata('tuitionCalculator');

export default function TuitionCalculatorPage() {
  return (
    <ToolPage
      title="Tuition calculator"
      text="Estimate your semester fee at Southeast University and what you pay in each installment."
    >
      <ToolJsonLd page="tuitionCalculator" faq={tuitionFaq} />
      <TuitionCalculator />
      <ToolFaq items={tuitionFaq} />
    </ToolPage>
  );
}
