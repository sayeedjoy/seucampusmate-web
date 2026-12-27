import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { siteConfig } from '@/site.config';

/** Label that rolls up to a copy of itself when the surrounding `group` is hovered. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden leading-[1.3]">
      <span
        data-label={children}
        className="block transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] after:absolute after:inset-x-0 after:top-full after:content-[attr(data-label)] group-hover:-translate-y-full motion-reduce:transition-none"
      >
        {children}
      </span>
    </span>
  );
}

function SmartLink({
  href,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
}) {
  return /^(https?:|mailto:)/.test(href) ? (
    <a
      href={href}
      {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
    />
  ) : (
    <Link href={href} {...rest} />
  );
}

export const pill = {
  base: 'group inline-flex items-center justify-between gap-2.5 whitespace-nowrap rounded-full text-[15px] font-semibold tracking-[-0.01em] outline-offset-3 transition-[filter,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-mint disabled:pointer-events-none disabled:opacity-60',
  size: { md: 'h-13 pl-[22px] pr-2', sm: 'h-[46px] pl-5 pr-[7px]' },
  tone: {
    brand:
      'bg-linear-to-br from-[#17826F] via-[#0E6B5C] to-[#0A5548] text-white shadow-[0_14px_30px_-14px_rgba(14,107,92,.75),inset_0_1px_0_rgba(255,255,255,.22)] hover:brightness-110',
    dark: 'bg-linear-to-b from-[#1C3D36] to-ink text-white shadow-[0_14px_30px_-14px_rgba(11,31,27,.7),inset_0_1px_0_rgba(255,255,255,.12)] hover:brightness-125',
    light: 'border border-hair bg-white text-ink shadow-[0_8px_20px_-14px_rgba(11,31,27,.35)]',
  },
  dot: { brand: 'bg-white text-pine', dark: 'bg-mint text-ink', light: 'bg-ink text-white' },
};
export type PillTone = keyof typeof pill.tone;

export function PillInner({
  children,
  tone,
  size = 'md',
}: {
  children: string;
  tone: PillTone;
  size?: 'md' | 'sm';
}) {
  return (
    <>
      <Roll>{children}</Roll>
      <span
        className={cn(
          'grid shrink-0 place-items-center rounded-full',
          size === 'md' ? 'size-9' : 'size-8',
          pill.dot[tone],
        )}
      >
        <HugeiconsIcon
          icon={ArrowUpRight01Icon}
          className="size-4 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:rotate-45 motion-reduce:transition-none"
          aria-hidden
        />
      </span>
    </>
  );
}

export function PillLink({
  href,
  children,
  tone = 'brand',
  size = 'md',
  className,
}: {
  href: string;
  children: string;
  tone?: PillTone;
  size?: 'md' | 'sm';
  className?: string;
}) {
  return (
    <SmartLink href={href} className={cn(pill.base, pill.size[size], pill.tone[tone], className)}>
      <PillInner tone={tone} size={size}>
        {children}
      </PillInner>
    </SmartLink>
  );
}

export function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <SmartLink
      href={href}
      className="group inline-flex items-center gap-2 border-b-[1.5px] border-ink pb-0.5 text-[15px] font-semibold tracking-[-0.01em] text-ink outline-offset-4 focus-visible:outline-2 focus-visible:outline-mint"
    >
      <Roll>{children}</Roll>
      <HugeiconsIcon
        icon={ArrowRight02Icon}
        className="size-4 transition-transform duration-500 group-hover:translate-x-1 motion-reduce:transition-none"
        aria-hidden
      />
    </SmartLink>
  );
}

export function PlayMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 283" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M119.553141,134.916362 L1.0599006,259.060547 C3.75619448,268.616998 10.7182836,276.3906 19.9208658,280.119977 C29.1234481,283.849353 39.5331235,283.115716 48.121672,278.132484 L181.448642,202.197919 L119.553141,134.916362 Z"
      />
      <path
        fill="#FBBC04"
        d="M239.370822,113.813616 L181.71353,80.7909097 L116.815965,137.741834 L181.978418,202.021326 L239.19423,169.351804 C249.525723,163.942452 256,153.24465 256,141.58271 C256,129.92077 249.525723,119.222968 239.19423,113.813616 L239.370822,113.813616 Z"
      />
      <path
        fill="#4285F4"
        d="M1.0599006,23.4868015 C0.343633396,26.134699 -0.0127538816,28.8670014 0,31.6100341 L0,250.937314 C0.00751268399,253.679042 0.363556675,256.408712 1.0599006,259.060547 L123.614758,138.095018 L1.0599006,23.4868015 Z"
      />
      <path
        fill="#34A853"
        d="M120.436101,141.273674 L181.71353,80.7909097 L48.5631521,4.50316009 C43.5539929,1.56944036 37.8568091,0.0156629668 32.0517989,0 C17.6444261,-0.0284873284 4.97836875,9.53420553 1.0599006,23.3985055 L120.436101,141.273674 Z"
      />
    </svg>
  );
}

export function PlayButton({
  tone = 'light',
  className,
}: {
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <a
      href={siteConfig.playStoreUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex h-14 items-center gap-2.5 rounded-full pl-[18px] pr-6 outline-offset-3 transition-[filter,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-mint motion-reduce:transform-none',
        tone === 'dark'
          ? 'bg-linear-to-b from-[#1C3D36] to-ink text-white shadow-[0_14px_30px_-14px_rgba(11,31,27,.7)]'
          : 'border border-hair bg-white text-ink shadow-[0_10px_24px_-16px_rgba(11,31,27,.4)]',
        className,
      )}
    >
      <PlayMark className="h-6 w-auto" />
      <span className="text-left leading-none">
        <span className="block text-[11px] opacity-75">Get it on</span>
        <span className="mt-1 block text-[17px] font-semibold tracking-[-0.02em]">Google Play</span>
      </span>
    </a>
  );
}

export type PhoneName = 'home' | 'bus' | 'academics' | 'calendar' | 'cover' | 'notices';
const PHONE_ALT: Record<PhoneName, string> = {
  home: "CampusMate home screen with today's classes and shortcuts",
  bus: 'CampusMate bus screen with routes and stops',
  academics: 'CampusMate academics screen with routine, CGPA and course tools',
  calendar: 'CampusMate academic calendar screen',
  cover: 'CampusMate cover page generator screen',
  notices: 'CampusMate notices screen',
};

/** Framed app screenshot, shown wherever the 3D phone is not running. */
export function PhoneFrame({
  name,
  className,
  priority,
}: {
  name: PhoneName;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={`/brand/pixel/${name}.webp`}
      alt={PHONE_ALT[name]}
      width={560}
      height={1188}
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      sizes="(min-width: 810px) 270px, 210px"
      className={cn('h-auto w-[210px] tab:w-[270px]', className)}
    />
  );
}

export function LogoTile({ size = 30 }: { size?: number }) {
  return (
    <Image
      src="/brand/app-icon.png"
      alt=""
      width={size * 2}
      height={size * 2}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-[28%] bg-white"
    />
  );
}

export const wrap = 'mx-auto w-full max-w-[1200px] px-4 tab:px-7';
export const h2 =
  'text-[36px] font-medium leading-[1.04] tracking-[-0.042em] text-balance text-ink desk:text-[48px]';
export const lead = 'text-[17px] leading-[1.55] text-body text-pretty desk:text-[18px]';
export const card =
  'rounded-[28px] border border-hair bg-[radial-gradient(120%_90%_at_0%_0%,#ECF8F4_0%,rgba(255,255,255,0)_46%),linear-gradient(#fff,#F9FCFB)]';

/** Title on the left, supporting line on the right, as most sections open. */
export function SectionHead({
  title,
  text,
  id,
  as: Tag = 'h2',
}: {
  title: string;
  text: string;
  id?: string;
  as?: 'h2' | 'h3';
}) {
  return (
    <div className="flex flex-col gap-5 desk:flex-row desk:items-end desk:justify-between">
      <Tag id={id} className={cn(h2, 'max-w-[452px]')}>
        {title}
      </Tag>
      <p className={cn(lead, 'max-w-[453px]')}>{text}</p>
    </div>
  );
}
