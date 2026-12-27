import { JsonLd } from '@/components/json-ld';
import { Bento } from '@/components/site/home/bento';
import { Cta, OnTheWeb } from '@/components/site/home/close';
import { Features } from '@/components/site/home/features';
import { Goals } from '@/components/site/home/goals';
import { Hero } from '@/components/site/home/hero';
import { Moves } from '@/components/site/home/moves';
import { Questions } from '@/components/site/home/questions';
import { Reviews } from '@/components/site/home/reviews';
import { Ring } from '@/components/site/home/ring';
import { Showcases } from '@/components/site/home/showcase';
import { Stats } from '@/components/site/home/stats';
import { PhoneStage } from '@/components/site/phone-stage';
import { homeFaq } from '@/lib/faqs';
import { createPageMetadata } from '@/lib/metadata';
import { getFaqStructuredData, getMobileAppStructuredData } from '@/lib/structured-data';

export const metadata = createPageMetadata('home');

export default function Page() {
  return (
    <>
      <JsonLd nodes={[getMobileAppStructuredData(), getFaqStructuredData(homeFaq)]} />
      <PhoneStage />
      <Hero />
      <Showcases />
      <Bento />
      <Goals />
      <Moves />
      <Ring />
      <Stats />
      <Features />
      <Reviews />
      <OnTheWeb />
      <Questions />
      <Cta />
    </>
  );
}
