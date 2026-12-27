import { Suspense } from 'react';
import Link from 'next/link';
import { BackToTop } from '@/components/site/back-to-top';
import { Contributors } from '@/components/site/contributors';
import { GithubMark } from '@/components/site/github-mark';
import { LogoTile, PlayButton } from '@/components/site/ui';
import { siteConfig } from '@/site.config';

const COLUMNS = [
  { title: 'Tools', links: siteConfig.quickLinks },
  { title: 'CampusMate', links: siteConfig.supportLinks },
  { title: 'Legal', links: siteConfig.legalLinks },
] as const;

const YEAR = new Date().getFullYear();

export function Footer() {
  const { business, name, shortName, social } = siteConfig;
  return (
    <footer className="relative z-[6] rounded-t-[40px] bg-ink px-4 pb-9 pt-[72px] text-white tab:px-7">
      <div className="mx-auto flex w-full max-w-[1144px] flex-col gap-14">
        <div className="flex flex-col gap-8 border-b border-white/10 pb-14 desk:flex-row desk:items-end desk:justify-between">
          <h2 className="max-w-[380px] text-[32px] font-medium leading-[1.08] tracking-[-0.04em] text-balance desk:text-[40px]">
            Stuck, or have an idea? Tell us.
          </h2>
          <div className="w-full desk:w-[522px]">
            <p className="mb-3 text-[14px] text-white/60">Questions, bugs, ideas</p>
            <a
              href={social.email}
              className="group flex h-16 items-center justify-between gap-3 rounded-full border border-white/12 bg-white/6 pl-6 pr-2 outline-offset-3 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-mint"
            >
              <span className="truncate text-[15px] text-white/80">{business.supportEmail}</span>
              <span className="grid h-12 shrink-0 place-items-center rounded-full bg-linear-to-br from-mint-soft via-mint to-[#1F9A7A] px-6 text-[15px] font-semibold text-ink">
                Email us
              </span>
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-10 desk:flex-row desk:justify-between">
          <div className="flex flex-col items-start gap-5">
            <div className="flex items-center gap-3">
              <LogoTile size={52} />
              <p className="text-[14px] text-white/60">
                <b className="block text-[17px] font-semibold tracking-[-0.02em] text-white">
                  {shortName}
                </b>
                Free on Android
              </p>
            </div>
            <PlayButton className="border-transparent" />
            <Suspense fallback={null}>
              <Contributors />
            </Suspense>
          </div>
          <div className="grid grid-cols-2 gap-10 tab:grid-cols-3 desk:w-[640px]">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="mb-4 text-[14px] text-white/55">{col.title}</h3>
                <ul className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="rounded text-[15px] font-medium text-white/90 outline-offset-3 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-mint"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 tab:flex-row tab:items-center tab:justify-between">
          <p className="text-[13px] text-white/60">
            © {YEAR} {name}. Built by SEU students, for SEU students.
          </p>
          <div className="flex gap-2.5">
            <a
              href={social.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="CampusMate on GitHub"
              className="grid size-11 place-items-center rounded-full border border-white/15 outline-offset-3 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-mint"
            >
              <GithubMark className="size-5" />
            </a>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
