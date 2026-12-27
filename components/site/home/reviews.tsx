import { StarIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Marquee } from '@/components/ui/marquee';
import { siteConfig } from '@/site.config';
import { Reveal } from '../reveal';
import { ReviewPhoto } from '../review-photo';
import { reviews } from '../reviews';
import { card, PlayMark, SectionHead, wrap } from '../ui';

function Cards({ items }: { items: typeof reviews }) {
  return items.map((r) => (
    <figure
      key={r.name}
      className={`${card} flex h-[240px] w-[310px] flex-col justify-between rounded-[24px]! p-6 tab:w-[380px] tab:p-[26px]`}
    >
      <div>
        <div className="flex gap-1 text-gold" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <HugeiconsIcon icon={StarIcon} key={i} className="size-4" fill="currentColor" />
          ))}
        </div>
        <blockquote className="mt-3.5 text-[16px] leading-[1.5] text-pretty text-ink">
          {r.text}
        </blockquote>
      </div>
      <figcaption className="flex items-center gap-3">
        <ReviewPhoto review={r} />
        <span className="text-[14px] leading-tight text-body">
          <b className="block text-[15px] font-semibold text-ink">{r.name}</b>Google Play review
        </span>
      </figcaption>
    </figure>
  ));
}

export function Reviews() {
  return (
    <section className="flex flex-col gap-10 overflow-clip py-14 desk:pb-0 desk:pt-28">
      <div className={`${wrap} flex flex-col gap-9`}>
        <Reveal>
          <SectionHead
            title="Loved by students who just want to know."
            text="What students wrote about CampusMate on Google Play."
          />
        </Reveal>
        <Reveal delay={0.05}>
          <a
            href={siteConfig.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-[18px] border border-hair bg-white py-2.5 pl-3 pr-5 text-[13px] text-body transition-colors hover:border-mint"
          >
            <span className="grid size-10 place-items-center rounded-xl border border-hair">
              <PlayMark className="h-5 w-auto" />
            </span>
            <span>
              <span className="flex items-center gap-1 text-[15px] text-ink">
                <HugeiconsIcon
                  icon={StarIcon}
                  className="size-3.5 text-gold"
                  fill="currentColor"
                  aria-hidden
                />
                <b className="font-semibold">4.9</b> /5
              </span>
              Google Play rating
            </span>
          </a>
        </Reveal>
      </div>
      <Reveal className="flex flex-col [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] motion-reduce:[&_.animate-marquee]:[animation-play-state:paused]">
        <Marquee pauseOnHover className="[--duration:46s] [--gap:18px]">
          <Cards items={reviews.slice(0, 3)} />
        </Marquee>
        <Marquee pauseOnHover reverse className="[--duration:52s] [--gap:18px]">
          <Cards items={reviews.slice(3)} />
        </Marquee>
      </Reveal>
    </section>
  );
}
