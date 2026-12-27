/**
 * Behaviour behind the marketing widgets (cards with a `data-fxroot` root).
 * Markup is server-rendered; this adds the enter states, counters and loops that
 * fx.css animates. Returns a cleanup so it can be used straight from an effect.
 */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Children that rise one after another when their card enters. */
const STAGGERED = '.num,.st1 p,.st2 p,.st4 p,.mv .tx,.biz .row,.biz .tot';
const STAGGER_GROUPS = '.st1,.st2,.st4,.mv,.biz';

function formatCount(el: HTMLElement, progress: number) {
  const { to = '0', dec = '0', pre = '', suf = '' } = el.dataset;
  const digits = Number(dec);
  const value = Number(to) * progress;
  el.textContent =
    pre +
    value.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }) +
    suf;
}

export function initFx(piece: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const one = (s: string) => piece.querySelector<HTMLElement>(s);
  const all = (s: string) => Array.from(piece.querySelectorAll<HTMLElement>(s));

  const observe = (
    targets: Element[],
    options: IntersectionObserverInit,
    onEnter: (el: HTMLElement, io: IntersectionObserver) => void,
  ) => {
    if (!targets.length) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) onEnter(e.target as HTMLElement, io);
    }, options);
    targets.forEach((t) => io.observe(t));
    cleanups.push(() => io.disconnect());
  };
  const every = (fn: () => void, ms: number) => {
    const id = window.setInterval(fn, ms);
    cleanups.push(() => window.clearInterval(id));
  };

  if (piece.matches(STAGGER_GROUPS)) {
    all(STAGGERED).forEach((el, i) => {
      el.classList.add('ri');
      el.style.setProperty('--d', String(i));
    });
  }

  // `go` starts a card's own animation, `in` reveals the card itself
  observe([piece], { threshold: piece.matches('.mv') ? 0.6 : 0.3 }, (el, io) => {
    el.classList.add('go');
    io.disconnect();
  });
  const reveals = all('.rv');
  if (piece.classList.contains('rv')) reveals.push(piece);
  else piece.classList.add('in');
  observe(reveals, { threshold: 0.2 }, (el, io) => {
    el.classList.add('in');
    io.unobserve(el);
  });

  // the server renders final values, so counters only rewind once they can animate
  const counters = all('[data-to]');
  if (!reduce) {
    counters.forEach((el) => formatCount(el, 0));
    observe(counters, { threshold: 0.45 }, (el, io) => {
      io.unobserve(el);
      const t0 = performance.now();
      const tick = () => {
        const k = clamp((performance.now() - t0) / 1600);
        formatCount(el, ease(k));
        if (k < 1) requestAnimationFrame(tick);
      };
      tick();
    });
  }

  // notifications: focus moves down the list
  const notes = all('.nt>div');
  if (notes.length && !reduce) {
    let i = 0;
    notes[0].classList.add('hot');
    every(() => {
      notes[i].classList.remove('hot');
      i = (i + 1) % notes.length;
      notes[i].classList.add('hot');
    }, 2000);
  }

  // toast: one child is shown at a time
  const toast = one('.ktoast');
  if (toast && !reduce) {
    const items = Array.from(toast.querySelectorAll<HTMLElement>('[data-toast]'));
    let i = 0;
    every(() => {
      toast.classList.add('out');
      window.setTimeout(() => {
        items[i].hidden = true;
        i = (i + 1) % items.length;
        items[i].hidden = false;
        toast.classList.remove('out');
      }, 480);
    }, 2800);
  }

  return () => cleanups.forEach((c) => c());
}
