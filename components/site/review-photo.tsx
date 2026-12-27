import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { reviews } from './reviews';

/** Reviewer photo from Google Play, or their initial when Google won't serve it. */
export function ReviewPhoto({
  review,
  className,
}: {
  review: (typeof reviews)[number];
  className?: string;
}) {
  return (
    <Avatar className={cn('size-10 bg-tint', className)}>
      <AvatarImage
        src={review.photo}
        alt=""
        referrerPolicy="no-referrer"
        className="object-cover"
      />
      <AvatarFallback className="bg-tint text-sm font-semibold text-pine">
        {review.name.charAt(0)}
      </AvatarFallback>
    </Avatar>
  );
}
