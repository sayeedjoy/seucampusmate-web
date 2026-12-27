import Link from 'next/link';
import { LogoTile } from '@/components/site/ui';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="CampusMate home"
      className={cn(
        'flex items-center gap-[9px] rounded-full text-[20px] font-semibold tracking-[-0.03em] outline-offset-4 focus-visible:outline-2 focus-visible:outline-mint',
        className,
      )}
    >
      <LogoTile />
      CampusMate
    </Link>
  );
}
