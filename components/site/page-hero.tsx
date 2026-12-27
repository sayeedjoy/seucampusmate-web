import { cn } from '@/lib/utils';
import { DotField } from './dot-field';
import { Reveal, WordReveal } from './reveal';
import { wrap } from './ui';

/** Opening of every inner page: soft brand glow, dots, a large headline and one line of text. */
export function PageHero({
  title,
  text,
  note,
  align = 'center',
}: {
  title: string;
  text: string;
  note?: string;
  align?: 'center' | 'left';
}) {
  const centred = align === 'center';
  return (
    <section className="relative overflow-clip bg-[radial-gradient(50%_70%_at_18%_-10%,rgba(143,230,207,.5),transparent_70%),radial-gradient(45%_60%_at_88%_0%,rgba(211,243,234,.9),transparent_70%)] pb-14 pt-36 desk:pb-16 desk:pt-[190px]">
      <DotField />
      <div
        className={cn(wrap, 'relative flex flex-col gap-5', centred && 'items-center text-center')}
      >
        <WordReveal
          text={title}
          className="max-w-[720px] text-[50px] font-medium leading-[1.02] tracking-[-0.05em] text-balance text-ink tab:text-[60px] desk:text-[80px]"
        />
        <Reveal delay={0.1}>
          <p className="max-w-[560px] text-[17px] leading-[1.55] text-pretty text-body desk:text-[20px]">
            {text}
          </p>
          {note && <p className="mt-3 text-[14px] text-body">{note}</p>}
        </Reveal>
      </div>
    </section>
  );
}
