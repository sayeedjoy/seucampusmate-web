import { CtaBand } from '@/components/site/cta-band';
import { FaqList } from '@/components/site/faq';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { h2, lead, PillLink, SectionHead, wrap } from '@/components/site/ui';
import { PlanCards, PlanComparison } from '@/components/premium/PricingPlans';
import { JsonLd } from '@/components/json-ld';
import { pricingFaq } from '@/lib/faqs';
import { createPageMetadata } from '@/lib/metadata';
import {
  getBreadcrumbStructuredData,
  getFaqStructuredData,
  getPricingStructuredData,
} from '@/lib/structured-data';

export const metadata = createPageMetadata('pricing');

export default function PricingPage() {
  return (
    <>
      <JsonLd
        nodes={[
          getPricingStructuredData(),
          getFaqStructuredData(pricingFaq),
          getBreadcrumbStructuredData('pricing'),
        ]}
      />
      <PageHero
        title="Simple pricing for students."
        text="Start free and upgrade when you need unlimited exports and tools. Pay once, with no subscription and no hidden fees."
      />
      <Reveal className={wrap}>
        <div className="mx-auto max-w-[900px]">
          <PlanCards />
        </div>
      </Reveal>

      <section className={`${wrap} flex flex-col gap-10 pt-20 desk:pt-28`}>
        <Reveal>
          <SectionHead
            title="Compare every feature."
            text="What each plan includes, side by side."
          />
        </Reveal>
        <Reveal>
          <PlanComparison />
        </Reveal>
      </section>

      <section
        className={`${wrap} flex flex-col gap-8 pt-20 desk:flex-row desk:gap-[60px] desk:pt-28`}
      >
        <Reveal className="flex flex-col items-start gap-5 desk:w-[434px] desk:shrink-0">
          <h2 className={h2}>Billing questions.</h2>
          <p className={`${lead} max-w-[330px]`}>Still unsure? Write to us before you pay.</p>
          <PillLink href="/contact">Contact support</PillLink>
        </Reveal>
        <Reveal className="flex-1" delay={0.05}>
          <FaqList items={pricingFaq} />
        </Reveal>
      </section>

      <CtaBand
        title="Try it free first."
        text="Every core tool works without paying. Get the app and see if it fits your semester."
      />
    </>
  );
}
