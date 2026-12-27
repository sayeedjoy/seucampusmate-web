'use client';

import { motion, useReducedMotion } from 'motion/react';
import { PlusSignIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useId, useState } from 'react';
import type { FaqItem } from '@/lib/faqs';
import { cn } from '@/lib/utils';

export function FaqList({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <div>
      {items.map((item, i) => {
        const on = i === open;
        return (
          <div key={item.q} className="border-b border-hair">
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={on}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(on ? -1 : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-[18px] font-medium tracking-[-0.02em] text-ink outline-offset-2 focus-visible:outline-2 focus-visible:outline-mint desk:text-[20px]"
              >
                {item.q}
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-full border transition-colors duration-300',
                    on ? 'border-mint bg-mint' : 'border-hair bg-white',
                  )}
                >
                  <HugeiconsIcon
                    icon={PlusSignIcon}
                    className={cn(
                      'size-4 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
                      on && 'rotate-45',
                    )}
                    aria-hidden
                  />
                </span>
              </button>
            </h3>
            {/* Closed answers stay in the HTML so crawlers and assistants can read them. */}
            <motion.div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              inert={!on}
              initial={false}
              animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { type: 'spring', duration: 0.45, bounce: 0 }}
              className="overflow-hidden"
            >
              <p className="max-w-[560px] pb-7 text-[17px] leading-[1.6] text-body">{item.a}</p>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
