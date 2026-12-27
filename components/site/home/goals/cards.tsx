'use client';

import Image from 'next/image';
import { AlarmClockIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { animate, useInView, useReducedMotion } from 'motion/react';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Count } from '@/components/stageshow/kit';
import { cn } from '@/lib/utils';
import { Choice } from '../choice';
import './cards.css';

// The three cards that stack beside the phone. Each is one object on its own ground:
// a calendar counting down, a day you can drag through, and the cover pages themselves.

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const TRAVEL = [0.45, 0, 0.1, 1] as const;

function Card({
  kind,
  title,
  text,
  onEnter,
  children,
}: {
  kind: 'dates' | 'day' | 'covers';
  title: string;
  text: string;
  /** Runs once when the card is mostly in view; may return a cleanup. */
  onEnter: (reduce: boolean) => (() => void) | void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion() ?? false;
  const enter = useRef(onEnter);
  useEffect(() => {
    if (seen) return enter.current(reduce) ?? undefined;
  }, [seen, reduce]);
  return (
    <article ref={ref} className={cn('gc', `gc-${kind}`)}>
      <h3 className="gc-copy">
        <b>{title}</b> <span>{text}</span>
      </h3>
      {children}
    </article>
  );
}

/* ---------------- Deadlines ---------------- */

// Sunday 20 December 2026 to Saturday 23 January 2027. Finals start on 17 January and the
// last installment is due on 14 January, as in the app's academic calendar.
const DAYS = Array.from({ length: 35 }, (_, i) => (i < 12 ? 20 + i : i - 11));
const FINALS = 28;
const FEE = 25;
/** The day the phone beside this card shows: 21 days before finals. */
const TODAY = 7;

export function DatesCard() {
  const [today, setToday] = useState(0);
  const [left, setLeft] = useState(FINALS);
  return (
    <Card
      kind="dates"
      title="Every deadline, counted down."
      text="Exams, registration and fees, from the academic calendar."
      onEnter={(reduce) => {
        setLeft(FINALS - TODAY);
        if (reduce) return setToday(TODAY);
        const run = animate(0, TODAY, {
          duration: 1.3,
          delay: 0.25,
          ease: TRAVEL,
          onUpdate: (v) => setToday(Math.round(v)),
        });
        return () => run.stop();
      }}
    >
      <p className="gc-left">
        <Count value={left} duration={1500} className="gc-left-number" />
        <span>
          days until
          <br />
          finals
        </span>
      </p>
      <div className="gc-month" aria-hidden>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d} className="gc-weekday">
            {d}
          </span>
        ))}
        {DAYS.map((n, i) => (
          <span
            key={i}
            className="gc-date"
            data-is={
              i >= FINALS ? 'finals' : i === today ? 'today' : i < today ? 'past' : undefined
            }
          >
            <b>{n}</b>
            {n === 1 && <small>Jan</small>}
            {i === FEE && <small>Fees</small>}
            {i === FINALS && <small>Finals</small>}
          </span>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Routine ---------------- */

const at = (h: number, m = 0) => h * 60 + m;
const OPEN = at(8, 15);
const CLOSE = at(14, 15);
const CLASSES = [
  { name: 'English Composition', from: at(8, 30), to: at(9, 45) },
  { name: 'Data Structures', from: at(10, 10), to: at(11, 25) },
  { name: 'Physics Lab', from: at(11, 50), to: at(13, 5) },
  { name: 'Linear Algebra', from: at(13, 30), to: at(14, 45) },
];
const HOURS = [9, 10, 11, 12, 13, 14];
const clock = (t: number) => `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')}`;
const spoken = (t: number) => `${clock(t)} ${t < at(12) ? 'AM' : 'PM'}`;
const span = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
const place = (from: number, to = from) => vars({ '--from': from - OPEN, '--span': to - from });

export function DayCard() {
  const [now, setNow] = useState(at(9));
  const [held, setHeld] = useState(false);
  const day = useRef<HTMLDivElement>(null);
  const intro = useRef<{ stop: () => void } | null>(null);
  const grab = useRef(0);
  const next = CLASSES.find((c) => c.from > now);

  const go = (t: number) => {
    intro.current?.stop();
    setNow(Math.min(CLOSE, Math.max(OPEN, Math.round(t))));
  };
  const timeAt = (y: number) => {
    const r = day.current!.getBoundingClientRect();
    return OPEN + ((y - r.top) / r.height) * (CLOSE - OPEN);
  };
  const onDown = (e: PointerEvent<HTMLElement>) => {
    if (held) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = now - timeAt(e.clientY);
    intro.current?.stop();
    setHeld(true);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = {
      ArrowDown: 5,
      ArrowRight: 5,
      ArrowUp: -5,
      ArrowLeft: -5,
      PageDown: 60,
      PageUp: -60,
    }[e.key];
    const to = e.key === 'Home' ? OPEN : e.key === 'End' ? CLOSE : step && now + step;
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };

  return (
    <Card
      kind="day"
      title="A routine that reminds you."
      text="Before every class, on your phone and home screen. Drag the clock."
      onEnter={(reduce) => {
        if (reduce) return setNow(at(9, 55));
        const run = animate(at(9), at(9, 55), {
          duration: 1.6,
          delay: 0.3,
          ease: TRAVEL,
          onUpdate: (v) => setNow(Math.round(v)),
        });
        intro.current = run;
        return () => run.stop();
      }}
    >
      <div ref={day} className="gc-timeline">
        {HOURS.map((h) => (
          <span
            key={h}
            className="gc-hour"
            style={place(at(h))}
            data-under={Math.abs(at(h) - now) < 17 || undefined}
          >
            {h % 12 || 12} {h < 12 ? 'AM' : 'PM'}
          </span>
        ))}
        {/* drawn first, so it passes behind the class you are in */}
        <span className="gc-now-line" style={place(now)} />
        {CLASSES.map((c) => {
          const live = now >= c.from && now < c.to;
          const soon = c === next && c.from - now <= 60;
          return (
            <div
              key={c.name}
              className="gc-class"
              data-is={live ? 'live' : now >= c.to ? 'done' : soon ? 'next' : undefined}
              style={place(c.from, c.to)}
            >
              <b>{c.name}</b>
              <span>
                {clock(c.from)} to {spoken(c.to)}
              </span>
              <em>
                {soon && <HugeiconsIcon icon={AlarmClockIcon} size={16} strokeWidth={2} />}
                {live ? `${span(c.to - now)} left` : `In ${span(Math.max(1, c.from - now))}`}
              </em>
            </div>
          );
        })}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Time of day"
          aria-orientation="vertical"
          aria-valuemin={OPEN}
          aria-valuemax={CLOSE}
          aria-valuenow={now}
          aria-valuetext={spoken(now)}
          className="gc-now"
          data-held={held || undefined}
          style={place(now)}
          onPointerDown={onDown}
          onPointerMove={(e) => held && go(timeAt(e.clientY) + grab.current)}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          onKeyDown={onKey}
        >
          <span>{clock(now)}</span>
        </div>
      </div>
    </Card>
  );
}

/* ---------------- Cover pages ---------------- */

const COVERS = {
  heritage: 'Heritage',
  emerald: 'Emerald',
  'ocean-wave': 'Ocean wave',
  'campus-night': 'Campus night',
  'royal-gold': 'Royal gold',
  'navy-edge': 'Navy edge',
  skyline: 'Skyline',
  'campus-arch': 'Campus arch',
} as const;
type Cover = keyof typeof COVERS;
const NAMES = Object.keys(COVERS) as Cover[];

export function CoversCard() {
  const [cover, setCover] = useState<Cover>('emerald');
  const picked = useRef(false);
  const pick = (c: Cover) => {
    picked.current = true;
    setCover(c);
  };
  const on = NAMES.indexOf(cover);
  return (
    <Card
      kind="covers"
      title="Cover pages in seconds."
      text="Pick one of eight designs. Your details are already in place."
      onEnter={(reduce) => {
        const t = setTimeout(() => !picked.current && setCover('campus-night'), reduce ? 0 : 450);
        return () => clearTimeout(t);
      }}
    >
      <Choice
        name="cover-design"
        label="Cover design"
        options={NAMES}
        value={cover}
        onChange={pick}
        className="gc-designs"
      >
        {(c) => (
          <>
            <span className="sr-only">{COVERS[c]}</span>
            <Image src={`/brand/covers/${c}.webp`} alt="" width={36} height={51} />
          </>
        )}
      </Choice>
      <div className="gc-pages" aria-hidden>
        {NAMES.map((c, i) => {
          const d = i - on;
          return (
            <Image
              key={c}
              src={`/brand/covers/${c}.webp`}
              alt=""
              width={354}
              height={501}
              onClick={() => pick(c)}
              data-far={Math.abs(d) > 1 || undefined}
              style={vars({ '--d': d, '--a': Math.abs(d), zIndex: 9 - Math.abs(d) })}
            />
          );
        })}
      </div>
    </Card>
  );
}
