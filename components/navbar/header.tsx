'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavigationMenu } from 'radix-ui';
import { Fragment, useEffect, useState } from 'react';
import { GitHubStars } from '@/components/github-stars';
import { FeaturesMenu, FeatureTiles } from '@/components/navbar/features-menu';
import { Logo } from '@/components/navbar/logo';
import { PillLink, Roll } from '@/components/site/ui';
import { useTheme } from '@/components/theme-provider';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
import { isMarketingRoute } from '@/lib/marketing-routes';
import { cn } from '@/lib/utils';
import { siteConfig } from '@/site.config';

const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO ?? 'sayeedjoy/seucampusmate-web';
const round =
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-ink/6 text-ink outline-offset-2 transition-colors hover:bg-ink/10 focus-visible:outline-2 focus-visible:outline-mint dark:bg-white/10 dark:text-white dark:hover:bg-white/15 [&>svg]:size-[18px]';

/** True while scrolling down past the first screenful of content. */
function useHidden() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 4) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return hidden;
}

export function Header() {
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const reduce = useReducedMotion();
  const scrolledAway = useHidden();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState('');
  const themed = !isMarketingRoute(pathname);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 transition-transform duration-[550ms] ease-[cubic-bezier(.65,0,.35,1)] focus-within:translate-y-0 motion-reduce:transition-none',
        scrolledAway && !open && '-translate-y-[130px]',
      )}
    >
      <div className="pointer-events-auto mx-auto flex h-16 w-full max-w-[1148px] items-center justify-between rounded-full desk:grid desk:h-[58px] desk:max-w-[840px] desk:grid-cols-[1fr_auto_1fr] desk:px-[7px] border border-white/80 bg-linear-to-b from-white/85 to-white/60 pl-[18px] pr-2.5 text-ink shadow-[0_10px_30px_-18px_rgba(11,31,27,.3),inset_0_1px_0_rgba(255,255,255,.9)] backdrop-blur-[18px] dark:border-white/10 dark:from-[#161C1A]/90 dark:to-[#161C1A]/70 dark:text-white dark:shadow-none">
        <Logo className="desk:ml-2.5" />
        <NavigationMenu.Root
          aria-label="Pages"
          delayDuration={80}
          value={scrolledAway ? '' : menu}
          onValueChange={setMenu}
          className="hidden desk:block"
        >
          <NavigationMenu.List className="flex items-center">
            {siteConfig.navLinks.map((link) =>
              link.label === 'Features' ? (
                <FeaturesMenu
                  key={link.href}
                  label={link.label}
                  open={menu === 'features'}
                  active={pathname === '/cp' || pathname === '/hackathon'}
                />
              ) : (
                <NavigationMenu.Item key={link.href}>
                  <NavigationMenu.Link asChild active={pathname === link.href}>
                    <Link
                      href={link.href}
                      className="group flex h-9 items-center rounded-full px-3 text-[15px] font-medium tracking-[-0.01em] outline-offset-1 focus-visible:outline-2 focus-visible:outline-mint aria-[current=page]:bg-ink/6 dark:aria-[current=page]:bg-white/10"
                    >
                      <Roll>{link.label}</Roll>
                    </Link>
                  </NavigationMenu.Link>
                </NavigationMenu.Item>
              ),
            )}
          </NavigationMenu.List>
        </NavigationMenu.Root>
        <div className="flex items-center justify-end gap-2">
          {themed && <AnimatedThemeToggler className={round} onThemeChange={setTheme} />}
          <PillLink href={siteConfig.playStoreUrl} size="sm" className="hidden tab:inline-flex">
            Get the app
          </PillLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
            className={cn(round, 'desk:hidden')}
          >
            {open ? <HugeiconsIcon icon={Cancel01Icon} /> : <HugeiconsIcon icon={Menu01Icon} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="navigation"
            aria-label="Main"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.45, bounce: 0.1 }}
            className="pointer-events-auto mx-auto mt-2 flex max-w-[1148px] origin-top flex-col gap-1 rounded-3xl border border-hair bg-white p-2.5 text-ink shadow-[0_20px_50px_-20px_rgba(0,0,0,.25)] desk:hidden dark:border-white/10 dark:bg-[#161C1A] dark:text-white"
          >
            {siteConfig.navLinks.map((link) => (
              <Fragment key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  className="flex h-12 items-center rounded-2xl px-4 text-[17px] font-medium tracking-[-0.015em] outline-offset-0 focus-visible:outline-2 focus-visible:outline-mint aria-[current=page]:bg-ink/6 dark:aria-[current=page]:bg-white/10"
                >
                  {link.label}
                </Link>
                {link.label === 'Features' && (
                  <div className="mb-1 grid grid-cols-2 gap-2">
                    <FeatureTiles onPick={() => setOpen(false)} />
                  </div>
                )}
              </Fragment>
            ))}
            <div className="mt-1 flex items-center justify-between gap-3 border-t border-hair px-2 pt-3 dark:border-white/10">
              <GitHubStars repo={GITHUB_REPO} />
              <PillLink href={siteConfig.playStoreUrl} size="sm">
                Get the app
              </PillLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
