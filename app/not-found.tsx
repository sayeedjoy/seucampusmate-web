import { PillLink } from '@/components/site/ui';

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 py-20 text-center">
      <p className="text-[120px] font-medium leading-none tracking-[-0.06em] text-primary tab:text-[180px]">
        404
      </p>
      <h1 className="text-[32px] font-medium tracking-[-0.04em] text-foreground tab:text-[40px]">
        This page isn&apos;t on the routine.
      </h1>
      <p className="max-w-[400px] text-[17px] leading-[1.55] text-muted-foreground">
        The link may be old, or the page may have moved.
      </p>
      <PillLink href="/" className="mt-3">
        Back to home
      </PillLink>
    </section>
  );
}
