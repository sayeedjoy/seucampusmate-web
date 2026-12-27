'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

const OUT = [0.2, 0.7, 0.2, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
  y = 40,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={reduce ? { duration: 0 } : { duration: 1.1, ease: OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Headline that rises in word by word on load. Screen readers get the plain sentence. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, i) => (
          <span key={i}>
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 1.2, ease: [0.2, 0.8, 0.2, 1], delay: 0.1 + i * 0.05 }
              }
            >
              {word}
            </motion.span>{' '}
          </span>
        ))}
      </span>
    </h1>
  );
}
