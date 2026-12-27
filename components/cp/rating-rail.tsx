import { tierOf } from '@/lib/cp/tiers';
import { cn } from '@/lib/utils';

/** Solid up to the current rating, faint up to the peak, on a scale shared by the whole board. */
export function RatingRail({
  current,
  peak,
  scale,
  className,
}: {
  current: number;
  peak: number;
  scale: number;
  className?: string;
}) {
  const at = (rating: number) => `${Math.min(100, Math.max(0, (rating / scale) * 100))}%`;
  return (
    <span
      aria-hidden="true"
      className={cn('relative block h-1.5 rounded-full bg-foreground/8', className)}
    >
      <span
        className={cn('absolute inset-y-0 left-0 rounded-full opacity-30', tierOf(peak).bg)}
        style={{ width: at(peak) }}
      />
      <span
        className={cn('absolute inset-y-0 left-0 rounded-full', tierOf(current).bg)}
        style={{ width: at(current) }}
      />
    </span>
  );
}
