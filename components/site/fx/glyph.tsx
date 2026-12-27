import Image from 'next/image';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';

/** Icon in the `<i>` slot the widget CSS sizes and colours. */
export function Glyph({
  icon: Icon,
  className,
  fill,
  ...rest
}: {
  icon: IconSvgElement;
  className?: string;
  fill?: boolean;
  'data-label'?: string;
}) {
  return (
    <i className={className} data-svg="" aria-hidden="true" {...rest}>
      <HugeiconsIcon icon={Icon} width="1em" height="1em" fill={fill ? 'currentColor' : 'none'} />
    </i>
  );
}

export type AppIconName =
  | 'bell'
  | 'bookmark'
  | 'bus'
  | 'cgpa'
  | 'chat'
  | 'class-routine'
  | 'clubs'
  | 'contacts'
  | 'cover-page'
  | 'cp-ranking'
  | 'curriculum'
  | 'donors'
  | 'exams'
  | 'faculty'
  | 'faculty-review'
  | 'faq'
  | 'forum'
  | 'lock'
  | 'marks'
  | 'mentors'
  | 'notices'
  | 'office'
  | 'prayer'
  | 'premium'
  | 'questions'
  | 'rooms'
  | 'routine'
  | 'search'
  | 'settings'
  | 'social'
  | 'todo'
  | 'tuition'
  | 'ums'
  | 'upload';

/** The app's own 3D icons. */
export function AppIcon({
  name,
  size,
  className,
}: {
  name: AppIconName;
  size: number;
  className?: string;
}) {
  return (
    <Image
      src={`/brand/icons/${name}.webp`}
      alt=""
      width={size}
      height={size}
      className={className}
    />
  );
}
