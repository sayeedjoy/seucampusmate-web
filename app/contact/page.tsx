import { GithubIcon, Invoice03Icon, Mail01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import Link from 'next/link';
import { CtaBand } from '@/components/site/cta-band';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { card, wrap } from '@/components/site/ui';
import { createPageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

export const metadata = createPageMetadata('contact');

const { business, social } = siteConfig;

const WAYS: Array<{
  icon: IconSvgElement;
  title: string;
  text: string;
  href: string;
  label: string;
}> = [
  {
    icon: Mail01Icon,
    title: 'Email us',
    text: 'Questions, feedback or a bug you ran into.',
    href: `mailto:${business.supportEmail}`,
    label: business.supportEmail,
  },
  {
    icon: Invoice03Icon,
    title: 'Billing and refunds',
    text: 'Include the email address you used for the purchase.',
    href: '/refund-policy',
    label: 'Read the Refund Policy',
  },
  {
    icon: GithubIcon,
    title: 'Report on GitHub',
    text: 'The website is open source. Issues and fixes are welcome.',
    href: social.github,
    label: 'Open the repository',
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="We're here to help."
        text="Questions, feedback, or need help with your purchase? Pick whichever is easiest."
      />
      <section className={`${wrap} grid gap-4 tab:grid-cols-3`}>
        {WAYS.map(({ icon: Icon, title, text, href, label }, i) => (
          <Reveal key={title} delay={i * 0.05}>
            <Link
              href={href}
              className={`${card} group flex h-full min-h-[260px] flex-col p-7 text-ink outline-offset-3 transition-[border-color,box-shadow] duration-300 hover:border-mint hover:shadow-[0_24px_50px_-36px_rgba(14,107,92,.7)] focus-visible:outline-2 focus-visible:outline-mint`}
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-tint text-pine">
                <HugeiconsIcon icon={Icon} className="size-5" aria-hidden />
              </span>
              <h2 className="mt-auto pt-8 text-[22px] font-medium tracking-[-0.03em]">{title}</h2>
              <p className="mt-1.5 text-[15px] leading-[1.55] text-body tab:min-h-[3.1em]">
                {text}
              </p>
              <p className="mt-4 text-[15px] font-semibold text-pine [overflow-wrap:anywhere] group-hover:underline">
                {label}
              </p>
            </Link>
          </Reveal>
        ))}
      </section>
      <CtaBand
        title="Most answers are in the app."
        text="Notices, contacts and the academic calendar are a tap away."
      />
    </>
  );
}
