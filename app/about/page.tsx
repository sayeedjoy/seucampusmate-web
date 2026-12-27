import Image from 'next/image';
import { GithubIcon, Location01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { asc } from 'drizzle-orm';
import { CtaBand } from '@/components/site/cta-band';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { card, PhoneFrame, PillLink, SectionHead, TextLink, wrap } from '@/components/site/ui';
import { AboutBeliefs, AboutNumbers } from '@/components/site/widgets/about';
import { db } from '@/lib/db';
import { teamMembers, type TeamMember } from '@/lib/db/schema';
import { createPageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata('about');

const tile = 'relative h-[380px] overflow-hidden rounded-[32px] desk:h-[440px]';
const section = `${wrap} flex flex-col gap-10 pt-20 desk:gap-14 desk:pt-28`;

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <div className={`${card} h-full overflow-hidden text-ink`}>
      <div className="relative aspect-square bg-tint">
        <Image
          alt={member.name}
          src={member.imageUrl}
          fill
          sizes="(min-width: 1200px) 274px, 50vw"
          unoptimized
          className="object-cover"
        />
      </div>
      <div className="flex items-end justify-between gap-3 p-5">
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold tracking-[-0.02em]">{member.name}</h3>
          <p className="mt-0.5 text-[14px] text-body">{member.role}</p>
          <p className="text-[13px] text-body">{member.batch}</p>
        </div>
        {member.githubUrl && (
          <a
            href={member.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on GitHub`}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-hair outline-offset-2 transition-colors hover:border-mint hover:bg-tint focus-visible:outline-2 focus-visible:outline-mint"
          >
            <HugeiconsIcon icon={GithubIcon} className="size-4" />
          </a>
        )}
      </div>
    </div>
  );
}

export default async function AboutPage() {
  const members = await db
    .select()
    .from(teamMembers)
    .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id));

  return (
    <>
      <PageHero
        align="left"
        title="Made at SEU, for SEU."
        text="CampusMate is built by students, so planning a day on campus takes one app instead of five places."
      />

      <section className={`${wrap} grid gap-4 tab:grid-cols-2 desk:grid-cols-[1.42fr_1fr_1fr]`}>
        <Reveal className={`${tile} tab:max-desk:col-span-2`}>
          <Image
            src="/brand/art/campus-seu.webp"
            alt="Southeast University campus"
            fill
            priority
            sizes="(min-width: 1200px) 480px, 95vw"
            className="object-cover object-[78%_50%]"
          />
          <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-[14px] font-medium text-ink backdrop-blur-md">
            <HugeiconsIcon icon={Location01Icon} className="size-4 text-pine" aria-hidden />
            Southeast University, Dhaka
          </span>
        </Reveal>
        <Reveal
          delay={0.05}
          className={`${tile} flex justify-center bg-linear-to-br from-mint-soft via-mint to-[#1F9A7A] pt-9`}
        >
          <PhoneFrame name="home" className="h-max w-[250px]!" />
        </Reveal>
        <Reveal
          delay={0.1}
          className={`${tile} flex justify-center bg-linear-to-b from-[#16332D] to-ink pt-9`}
        >
          <PhoneFrame name="calendar" className="h-max w-[250px]!" />
        </Reveal>
      </section>

      <section
        className={`${wrap} flex flex-col gap-10 pt-20 desk:flex-row desk:justify-between desk:pt-28`}
      >
        <Reveal>
          <p className="max-w-[540px] text-[28px] font-medium leading-[1.25] tracking-[-0.035em] text-pretty text-ink desk:text-[32px]">
            The routine sits in one PDF, the bus times in another.{' '}
            <span className="text-ink/45">
              Results on a portal, notices on a page, the rest in a group chat.
            </span>{' '}
            We put it all in one app.
          </p>
        </Reveal>
        <Reveal
          delay={0.05}
          className="flex max-w-[480px] flex-col gap-5 text-[17px] leading-[1.6] text-body"
        >
          <p>
            We build the things students reach for every day: a routine that reminds you, a CGPA you
            can plan, a bus you can find.
          </p>
          <p>
            The project is open. If something is missing or wrong, you can open an issue, send a fix
            or just write to us.
          </p>
          <div className="flex flex-wrap items-center gap-[18px] pt-2">
            <PillLink href={siteConfig.social.github} tone="dark">
              Contribute on GitHub
            </PillLink>
            <TextLink href="/pricing">See plans</TextLink>
          </div>
        </Reveal>
      </section>

      <section className={`${wrap} pt-16 desk:pt-24`}>
        <AboutNumbers />
      </section>

      <section className={section}>
        <Reveal>
          <SectionHead title="What we believe." text="Four things behind every screen we build." />
        </Reveal>
        <AboutBeliefs />
      </section>

      <section className={section}>
        <Reveal>
          <SectionHead
            title="The people behind it."
            text="A student team dedicated to a better day at SEU."
          />
        </Reveal>
        {members.length === 0 ? (
          <p className="text-[15px] text-body">Team profiles will appear here soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 tab:grid-cols-3 desk:grid-cols-4">
            {members.map((member, i) => (
              <Reveal key={member.id} delay={(i % 4) * 0.05}>
                <MemberCard member={member} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <CtaBand
        title="Join the students already using it."
        text="Free on Google Play. It takes about a minute to add your routine."
      />
    </>
  );
}
