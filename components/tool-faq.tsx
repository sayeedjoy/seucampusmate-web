import type { FaqItem } from '@/lib/faqs';

/** Plain questions and answers below a tool. Follows the page theme, unlike the marketing FAQ. */
export function ToolFaq({ items }: { items: readonly FaqItem[] }) {
  return (
    <section className="mt-20 desk:mt-28">
      <h2 className="text-[28px] font-medium leading-tight tracking-[-0.04em] desk:text-4xl">
        Common questions
      </h2>
      <div className="mt-6 grid gap-x-8 tab:mt-8 tab:grid-cols-3">
        {items.map(({ q, a }) => (
          <div key={q} className="border-t border-border py-5">
            <h3 className="text-[17px] font-medium leading-snug tracking-[-0.02em] text-balance">
              {q}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-pretty text-muted-foreground">
              {a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
