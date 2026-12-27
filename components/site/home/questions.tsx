import { homeFaq } from '@/lib/faqs';
import { FaqList } from '../faq';
import { Reveal } from '../reveal';
import { h2, lead, PillLink, wrap } from '../ui';

export function Questions() {
  return (
    <section
      className={`${wrap} flex flex-col gap-8 py-14 desk:flex-row desk:gap-[60px] desk:pb-28 desk:pt-0`}
    >
      <Reveal className="flex flex-col items-start gap-5 desk:w-[434px] desk:shrink-0">
        <h2 className={h2}>Common questions.</h2>
        <p className={`${lead} max-w-[330px]`}>Something else on your mind? Write to us.</p>
        <PillLink href="/contact">Contact us</PillLink>
      </Reveal>
      <Reveal className="flex-1" delay={0.05}>
        <FaqList items={homeFaq} />
      </Reveal>
    </section>
  );
}
