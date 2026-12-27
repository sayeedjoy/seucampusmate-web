'use client';

import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function EventBanner({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const box = cn('aspect-video w-full rounded-2xl bg-foreground/10 object-cover', className);
  if (failed) {
    return (
      <div className={cn(box, 'grid place-items-center text-muted-foreground')}>
        <ImageOff aria-hidden="true" className="size-5" />
      </div>
    );
  }
  return (
    // Banner links can point at any host, which next/image does not allow.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // The image can fail before React attaches onError.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={box}
    />
  );
}
