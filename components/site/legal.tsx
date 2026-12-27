import type { ReactNode } from 'react';
import { PageHero } from './page-hero';
import { card, wrap } from './ui';

const UPDATED = new Date().toLocaleDateString();

/** Policy page: contents on the left, sections on the right. Links, lists and sub-headings are styled here. */
export function LegalPage({
  title,
  text,
  sections,
}: {
  title: string;
  text: string;
  sections: Array<{ title: string; body: ReactNode }>;
}) {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <>
      <PageHero title={title} text={text} note={`Last updated: ${UPDATED}`} />
      <div className={`${wrap} flex flex-col gap-10 pb-28 desk:flex-row desk:gap-16`}>
        <nav
          aria-label="On this page"
          className="desk:sticky desk:top-28 desk:w-[260px] desk:shrink-0 desk:self-start"
        >
          <ul className="flex flex-col gap-2.5 text-[15px] text-body">
            {sections.map((s) => (
              <li key={s.title}>
                <a
                  href={`#${slug(s.title)}`}
                  className="rounded outline-offset-3 transition-colors hover:text-pine focus-visible:outline-2 focus-visible:outline-mint"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {sections.map((s) => (
            <section
              key={s.title}
              id={slug(s.title)}
              className={`${card} scroll-mt-24 p-6 text-[17px] leading-[1.6] text-body tab:p-9 [&_a]:font-medium [&_a]:text-pine [&_a]:underline [&_a]:underline-offset-3 [&_h3]:mb-1.5 [&_h3]:mt-6 [&_h3]:text-[18px] [&_h3]:font-medium [&_h3]:tracking-[-0.02em] [&_h3]:text-ink [&_h3:first-of-type]:mt-0 [&_li]:pl-1.5 [&_li::marker]:text-mint [&_p+p]:mt-3 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul:last-child]:mb-0`}
            >
              <h2 className="mb-4 text-[26px] font-medium leading-[1.15] tracking-[-0.035em] text-ink">
                {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
