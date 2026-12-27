import { PlayButton, wrap } from './ui';
import { Reveal } from './reveal';

/** Dark closing card used on the inner pages. */
export function CtaBand({ title, text }: { title: string; text: string }) {
  return (
    <section className={`${wrap} pb-24 pt-20 desk:pb-28 desk:pt-28`}>
      <Reveal>
        <div className="flex flex-col items-center gap-5 rounded-[40px] bg-[radial-gradient(60%_70%_at_50%_115%,rgba(69,194,168,.42),transparent_70%),radial-gradient(45%_60%_at_15%_-10%,rgba(69,194,168,.3),transparent_70%)] bg-[#061512] px-6 py-20 text-center desk:px-10 desk:py-22">
          <h2 className="max-w-[560px] text-[36px] font-medium leading-[1.04] tracking-[-0.042em] text-balance text-white desk:text-[48px]">
            {title}
          </h2>
          <p className="max-w-[440px] text-[17px] leading-[1.55] text-pretty text-white/70">
            {text}
          </p>
          <PlayButton className="mt-3 border-transparent" />
        </div>
      </Reveal>
    </section>
  );
}
