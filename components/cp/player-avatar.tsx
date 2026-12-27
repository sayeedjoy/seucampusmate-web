import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

/** Codeforces photo, or the handle's first letter when there is none or it fails to load. */
export function PlayerAvatar({
  handle,
  src,
  size,
  className,
}: {
  handle: string;
  src: string;
  size: number;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState('');
  const hasPhoto = src && src !== failedSrc && !src.endsWith('/no-title.jpg');
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-medium text-accent-foreground after:absolute after:inset-0 after:rounded-full after:inset-ring after:inset-ring-black/10 dark:after:inset-ring-white/15',
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {hasPhoto ? (
        <Image
          src={src}
          alt=""
          width={size}
          height={size}
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        handle.charAt(0).toUpperCase()
      )}
    </span>
  );
}
