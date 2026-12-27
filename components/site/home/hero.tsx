import { StarIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import Image from 'next/image';
import { DotField } from '../dot-field';
import { Liquid } from '../liquid';
import { HeroReveal, WordReveal } from '../reveal';
import { PhoneFrame, PillLink, PlayButton } from '../ui';

export function Hero() {
  return (
    <section
      id="hero"
      className="relative overflow-clip px-4 pt-[104px] desk:h-screen desk:min-h-[680px] desk:px-7 desk:pt-[126px]"
    >
      <Liquid look="day" className="[mask-image:linear-gradient(180deg,#000_45%,transparent)]" />
      <DotField />
      <div className="relative flex flex-col items-center gap-5 text-center">
        <HeroReveal
          y={16}
          className="flex items-center gap-3 rounded-full border border-white/80 bg-white/60 py-[7px] pl-[7px] pr-[18px] backdrop-blur-md"
        >
          <span className="flex">
            {['jihad', 'rafi', 'tomal'].map((name) => (
              <Image
                key={name}
                src={`/brand/people/${name}.webp`}
                alt=""
                width={34}
                height={34}
                className="-ml-2.5 size-[34px] rounded-full border-2 border-white first:ml-0"
              />
            ))}
          </span>
          <span className="text-left text-[13px] leading-tight text-body">
            <span className="flex gap-0.5 text-gold">
              {Array.from({ length: 5 }, (_, i) => (
                <HugeiconsIcon
                  icon={StarIcon}
                  key={i}
                  className="size-3"
                  fill="currentColor"
                  aria-hidden
                />
              ))}
            </span>
            7K+ active users
          </span>
          <span className="hidden border-l border-ink/10 pl-3 text-[13px] text-body tab:block">
            <b className="font-semibold text-ink">4.9</b> on Google Play
          </span>
        </HeroReveal>
        <WordReveal
          text="Your whole campus, in one app"
          className="max-w-[760px] text-[50px] font-medium leading-[1.02] tracking-[-0.05em] text-balance text-ink tab:text-[60px] desk:text-[min(89px,11.4vh)]"
        />
        <HeroReveal delay={0.1}>
          <p className="max-w-[460px] text-[17px] leading-[1.55] text-pretty text-body desk:text-[20px]">
            CampusMate keeps your routine, CGPA, bus and notices together, made for Southeast
            University.
          </p>
        </HeroReveal>
        <HeroReveal delay={0.15}>
          <div
            id="hero-btns"
            className="flex flex-wrap items-center justify-center gap-2 tab:gap-3"
          >
            <PlayButton tone="dark" className="max-tab:pr-4 max-tab:pl-3.5" />
            <PillLink
              href="#features"
              tone="light"
              className="h-14 whitespace-nowrap pl-6 max-tab:pl-4 max-[24rem]:px-4 max-[24rem]:[&>span:last-child]:hidden"
            >
              Explore features
            </PillLink>
          </div>
        </HeroReveal>
        <HeroReveal
          delay={0.2}
          className="relative mt-5 flex w-full justify-center pb-12 desk:mt-[min(64px,7vh)] desk:pb-0"
        >
          <PhoneFrame
            name="home"
            priority
            className="transition-opacity duration-500 ease-out pocket:opacity-0 desk:h-[72vh] desk:w-auto [.stage-3d_&]:desk:opacity-0"
          />
          {/* taller than the phone, so it is never cut when it tilts */}
          <div
            data-pocket="hero"
            className="pointer-events-none absolute inset-x-0 -top-16 -bottom-6 desk:hidden"
          />
        </HeroReveal>
      </div>
    </section>
  );
}
