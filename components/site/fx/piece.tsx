'use client';

import { useEffect, useRef, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { initFx } from './engine';
import './fx.css';
import './about.css';

type PieceProps = ComponentProps<'div'> & {
  /** Extra classes for the outer box, which carries the widget tokens. */
  boxClassName?: string;
  /** Which stylesheet applies: `fxr` (fx.css) or `fxa` (about.css). */
  scope?: 'fxr' | 'fxa';
};

/** One animated marketing card. The outer box sizes it, the inner root is what the scoped CSS styles. */
export function Piece({ boxClassName, scope = 'fxr', className, children, ...rest }: PieceProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? initFx(ref.current) : undefined), []);
  return (
    <div className={cn(scope, boxClassName)}>
      <div ref={ref} data-fxroot="" className={className} {...rest}>
        {children}
      </div>
    </div>
  );
}
