'use client';

import Image from 'next/image';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Badge,
  Count,
  Roll,
  Stage,
  Text,
  Toggle,
  useReducedMotion,
  type Act,
  type LookTokens,
} from '@/components/stageshow/kit';
import { cn } from '@/lib/utils';
import './bento.css';

// The home page's feature grid, built with Stageshow (see REHEARSAL.md).
//
//   Tile     Span         Kind        The one thing                    Moves, once
//   Home     tall, right  Hero        the Pixel, cropped by the tile   the 3D phone lands in it
//   Bus      wide         Diagram     a bus coming along its route     it passes a stop, the count rolls
//   CGPA     1 x 1, dark  Stat        3.85                             the figure rolls to its target
//   Exams    1 x 1        Object      a stack of exam slips            the slips fan out
//   Tuition  wide         Component   the waiver switch                it turns on, the final part shrinks
//
// Each picture is its own Stage at 1:1, as wide as its tile; the copy is page text.
// On wide screens the tiles wait for the phone to fly past, then arrive in its wake.

const LOOK = {
  '--ss-accent': '#0e6b5c',
  '--ss-font': 'var(--font-geist-sans), system-ui, sans-serif',
  '--ss-text-strong': '#0b1f1b',
  '--ss-text': '#51645f',
  '--ss-success': '#1f9a7a',
  '--ss-success-soft': '#e3f5ef',
  '--ss-success-text': '#0e6b5c',
} as LookTokens;

type Beat = { on: boolean };
const before: Beat = { on: false };
const after: Beat = { on: true };

/** Plays a tile's beat once the tile has finished arriving. */
const beat = (shown: RefObject<boolean>) => async (a: Act<Beat>) => {
  while (!shown.current) await a.wait(80);
  await a.wait(620);
  await a.set({ on: true });
};

/** True from the moment tile `order` should appear, counted in the wake of the phone. */
function useArrival<T extends HTMLElement>(order: number) {
  const ref = useRef<T>(null);
  const shown = useRef(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const wide = window.matchMedia('(min-width: 75rem)');
    let timer = 0;
    const check = () => {
      const h = window.innerHeight;
      const r = el.getBoundingClientRect();
      const due = wide.matches
        ? el.closest('#bento')!.getBoundingClientRect().top < h * 0.14
        : r.top < h * 0.8 || r.bottom <= h;
      if (!due) return;
      stop();
      timer = window.setTimeout(
        () => {
          shown.current = true;
          setOn(true);
        },
        wide.matches ? order * 110 : 0,
      );
    };
    const stop = () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [order]);
  return { ref, shown, on };
}

/** The tile owns the crop, so each Stage is drawn at the exact size of its picture slot. */
function useSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function Tile({
  area,
  order,
  title,
  text,
  children,
}: {
  area: 'bus' | 'exam' | 'fee';
  order: number;
  title: string;
  text: string;
  children: (on: boolean, size: { width: number; height: number }) => ReactNode;
}) {
  const { ref, shown, on } = useArrival<HTMLElement>(order);
  const [slot, size] = useSlot();
  return (
    <article ref={ref} className={cn('cb-tile', `cb-${area}`)} data-shown={on || undefined}>
      <h3 className="cb-copy">
        <b>{title}</b> <span>{text}</span>
      </h3>
      <div ref={slot} className="cb-picture" aria-hidden="true">
        {size && (
          <Stage<Beat>
            width={size.width}
            height={size.height}
            initial={before}
            poster={after}
            play="once"
            script={beat(shown)}
            tokens={LOOK}
            className="cb-stage"
          >
            {(s) => children(s.on, size)}
          </Stage>
        )}
      </div>
    </article>
  );
}

/* ---------------- Bus (diagram) ---------------- */

const CORNER = 16;

/** Along the bottom, up past the lake, then across to campus. Works at any tile width. */
function route(w: number, h: number) {
  const low = h - 38;
  const high = Math.max(62, h * 0.4);
  const turn = w * 0.36;
  const end = w - 58;
  const first = turn - CORNER + 12;
  const bend = (Math.PI / 2) * CORNER;
  const rise = low - high - CORNER * 2;
  return {
    d: `M-12 ${low}H${turn - CORNER}A${CORNER} ${CORNER} 0 0 0 ${turn} ${low - CORNER}V${high + CORNER}A${CORNER} ${CORNER} 0 0 1 ${turn + CORNER} ${high}H${end}`,
    stops: [
      { x: w * 0.2, y: low, name: 'Rampura' },
      { x: turn + (end - turn) * 0.56, y: high, name: 'Police Plaza' },
      { x: end, y: high, name: 'SEU' },
    ],
    /** Distance travelled before the first stop, and just short of the second. */
    from: w * 0.03 + 12,
    to: first + bend + rise + bend + (end - turn) * 0.24 - CORNER,
  };
}

export function BusTile() {
  return (
    <Tile
      area="bus"
      order={1}
      title="Find your bus, live."
      text="Follow it on the map, or share the one you're on."
    >
      {(on, { width: w, height: h }) => {
        const r = route(w, h);
        return (
          <>
            <svg className="cb-map" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
              <path
                className="cb-lake"
                d={`M${w * 0.5} ${h + 10}C${w * 0.47} ${h * 0.74} ${w * 0.6} ${h * 0.62} ${w * 0.74} ${h * 0.68}S${w * 0.94} ${h * 0.6} ${w + 10} ${h * 0.7}V${h + 10}Z`}
              />
              <path
                className="cb-road"
                d={`M${w * 0.12} -10V${h + 10}M${w * 0.36} -10V${h + 10}M${w * 0.62} -10V${h * 0.62}M${w * 0.86} -10V${h * 0.6}M-10 ${h * 0.12}H${w + 10}M-10 ${h * 0.62}H${w * 0.5}M-10 ${h - 38}H${w * 0.46}M${w * 0.3} ${Math.max(62, h * 0.4)}H${w + 10}`}
              />
              <path className="cb-line" d={r.d} />
              {r.stops.map((s, i) => (
                <circle key={s.name} className="cb-stop" cx={s.x} cy={s.y} r={i === 2 ? 7 : 5} />
              ))}
            </svg>
            {r.stops.map((s) => (
              <span key={s.name} className="cb-stop-name" style={{ left: s.x, top: s.y + 13 }}>
                <Text>{s.name}</Text>
              </span>
            ))}
            <span
              className="cb-bus-pin"
              style={{ offsetPath: `path("${r.d}")`, offsetDistance: on ? r.to : r.from }}
            >
              <Image src="/brand/icons/bus.webp" alt="" width={34} height={34} />
            </span>
            <Badge tone="success" dot className="cb-eta">
              <Roll delay={760}>{on ? '1 stop away' : '2 stops away'}</Roll>
            </Badge>
          </>
        );
      }}
    </Tile>
  );
}

/* ---------------- CGPA (stat) ---------------- */

export function CgpaTile() {
  const reduce = useReducedMotion();
  const { ref, on } = useArrival<HTMLElement>(2);
  const [rolled, setRolled] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setRolled(true), 500);
    return () => clearTimeout(t);
  }, [on]);
  // 90 credits at 3.70, 45 to go: (3.75 x 135 - 3.70 x 90) / 45 = 3.85
  return (
    <article ref={ref} className="cb-tile cb-cgpa" data-shown={on || undefined}>
      <h3 className="cb-copy">
        <b>Aiming for 3.75?</b> <span>The planner shows what it takes.</span>
      </h3>
      <p className="cb-stat">
        <Count
          value={rolled || reduce ? 3.85 : 3.7}
          format={(n) => n.toFixed(2)}
          duration={1000}
          className="cb-stat-number"
        />
        <span className="cb-stat-label">GPA in each semester left</span>
      </p>
    </article>
  );
}

/* ---------------- Exams (object) ---------------- */

export function ExamTile() {
  return (
    <Tile
      area="exam"
      order={3}
      title="Never miss an exam."
      text="Search a course, add it to your calendar."
    >
      {(on) => (
        <div className="cb-slips" data-on={on || undefined}>
          <span className="cb-slip cb-slip-3" />
          <span className="cb-slip cb-slip-2" />
          <span className="cb-slip cb-slip-1">
            <Text className="cb-slip-kind">Final exam</Text>
            <Text className="cb-slip-title">Data Structures</Text>
            <span className="cb-slip-when">
              <Text>Mon, 18 Jan</Text>
              <Text>10:00 AM</Text>
            </span>
          </span>
        </div>
      )}
    </Tile>
  );
}

/* ---------------- Tuition (component) ---------------- */

const taka = (n: number) => `Tk ${n.toLocaleString('en-US')}`;
// Same rule as the tuition calculator: 40% and 30% of the full fee, and the waiver
// comes off the last part. 30,000 with 20% off its 25,000 tuition is 25,000.
const PARTS = [
  { name: 'First', full: 12000, waived: 12000 },
  { name: 'Second', full: 9000, waived: 9000 },
  { name: 'Final', full: 9000, waived: 4000 },
];

export function FeeTile() {
  return (
    <Tile
      area="fee"
      order={4}
      title="Tuition, worked out."
      text="Your waiver and every installment."
    >
      {(on) => (
        <div className="cb-fee-card">
          <div className="cb-fee-row">
            <span className="cb-fee-total">
              <Roll delay={260}>{taka(on ? 25000 : 30000)}</Roll>
            </span>
            <span className="cb-waiver">
              <Text>20% waiver</Text>
              <Toggle on={on} />
            </span>
          </div>
          <div className="cb-parts">
            {PARTS.map((p) => (
              <span
                key={p.name}
                className="cb-part"
                style={{ flexGrow: (on ? p.waived : p.full) / 1000 }}
              />
            ))}
            <span
              className="cb-part cb-part-saved"
              style={{ flexGrow: on ? 5 : 0, marginLeft: on ? 0 : -4 }}
            />
          </div>
          <div className="cb-legend">
            {PARTS.map((p) => (
              <span key={p.name} className="cb-legend-item">
                <Text className="cb-legend-name">{p.name}</Text>
                <span className="cb-legend-amount">
                  <Roll delay={260}>{taka(on ? p.waived : p.full)}</Roll>
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </Tile>
  );
}
