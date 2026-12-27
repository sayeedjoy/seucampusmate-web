'use client';

import Image from 'next/image';
import { useInView } from 'motion/react';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Calendar03Icon,
  CheckmarkCircle02Icon,
  FavouriteIcon,
  Megaphone01Icon,
  Task01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Count } from '@/components/stageshow/kit';
import { cn } from '@/lib/utils';
import { AppIcon, type AppIconName } from '../../fx/glyph';
import { Choice } from '../choice';
import './campus.css';

// "Built around how SEU works": six tiles a visitor can press.
// Pointer changes animate; keyboard changes land at once (`data-instant` on the grid).

const index = (i: number) => ({ '--i': i }) as CSSProperties;

function Tile({
  area,
  title,
  text,
  children,
}: {
  area: 'apps' | 'donors' | 'stops' | 'marks' | 'forum' | 'notes';
  title: string;
  text: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const shown = useInView(ref, { once: true, amount: 0.2 });
  return (
    <article ref={ref} className={cn('ct-tile', `ct-${area}`)} data-shown={shown || undefined}>
      <h3 className="ct-copy">
        <b>{title}</b> <span>{text}</span>
      </h3>
      {children}
    </article>
  );
}

/* ---------------- Every tool ---------------- */

const APPS: Record<string, [AppIconName, string]> = {
  Routine: ['class-routine', "Today's classes, and a countdown to the next one."],
  CGPA: ['cgpa', 'Plan the GPA you need, semester by semester.'],
  Bus: ['bus', 'Every route and stop, with live buses on the map.'],
  Exams: ['exams', 'Search a course and get its exam date.'],
  Notices: ['notices', 'University notices, without checking the website.'],
  Tuition: ['tuition', 'Your fees, your waiver and every installment.'],
  Covers: ['cover-page', 'Assignment cover pages, ready to print.'],
  Reviews: ['faculty-review', 'Read what students say before you register.'],
  Donors: ['donors', 'Find a blood donor in the SEU community.'],
  'CP rank': ['cp-ranking', "See where you stand among SEU's Codeforces coders."],
  Prayer: ['prayer', "Today's prayer times in one glance."],
  Forum: ['forum', 'Ask a question, or answer one.'],
};
const APP_NAMES = Object.keys(APPS);

function AppsTile() {
  const [app, setApp] = useState('Routine');
  const [icon, text] = APPS[app];
  return (
    <Tile area="apps" title="The whole campus in one app." text="Press a tool to see what it does.">
      <Choice
        name="campus-app"
        label="CampusMate tools"
        options={APP_NAMES}
        value={app}
        onChange={setApp}
        className="ct-launcher"
        before={<span className="ct-cursor" style={index(APP_NAMES.indexOf(app))} aria-hidden />}
      >
        {(name) => (
          <>
            <AppIcon name={APPS[name][0]} size={52} />
            <span>{name}</span>
          </>
        )}
      </Choice>
      <p className="ct-detail" aria-live="polite">
        <span key={app} className="ct-swap">
          <AppIcon name={icon} size={40} />
          <span>
            <b>{app}</b>
            {text}
          </span>
        </span>
      </p>
    </Tile>
  );
}

/* ---------------- Blood donors ---------------- */

const GROUPS = ['A+', 'B+', 'AB+', 'O+', 'A-', 'B-', 'AB-', 'O-'] as const;
type Group = (typeof GROUPS)[number];
/** Red cells: a donor may carry no antigen (A, B, Rh) that the patient lacks. */
const canGive = (donor: Group, patient: Group) =>
  [...donor].every((c) => c === 'O' || c === '-' || patient.includes(c));
const NUMBER = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const spoken = (g: Group) => g.replace('-', '−');

function DonorsTile() {
  const [need, setNeed] = useState<Group>('B+');
  const givers = GROUPS.filter((g) => canGive(g, need)).length;
  return (
    <Tile
      area="donors"
      title="Blood donors, close by."
      text="Search the SEU community by group and call straight away."
    >
      <Choice
        name="campus-blood"
        label="Blood group needed"
        options={GROUPS}
        value={need}
        onChange={setNeed}
        className="ct-groups"
        state={(g) => (g === need ? 'need' : canGive(g, need) ? 'gives' : undefined)}
      >
        {(g) => spoken(g)}
      </Choice>
      <p className="ct-answer" aria-live="polite">
        <i aria-hidden />
        <span key={need} className="ct-swap">
          {givers === 1
            ? `Only ${spoken(need)} can give to ${spoken(need)}`
            : givers === 8
              ? `Every group can give to ${spoken(need)}`
              : `${NUMBER[givers]} groups can give to ${spoken(need)}`}
        </span>
      </p>
    </Tile>
  );
}

/* ---------------- Stops ---------------- */

export type Line = { from: string; stops: string[]; count: number };

function StopsTile({ lines }: { lines: Line[] }) {
  const [from, setFrom] = useState(lines[0].from);
  const line = lines.find((l) => l.from === from)!;
  return (
    <Tile area="stops" title="From your stop." text="Pick where you get on.">
      <Choice
        name="campus-stop"
        label="Where you get on"
        options={lines.map((l) => l.from)}
        value={from}
        onChange={setFrom}
        className="ct-chips"
      >
        {(name) => name}
      </Choice>
      <ol className="ct-line" key={from}>
        {line.stops.map((s, i) => (
          <li key={s} style={index(i)}>
            {s}
            {i === line.stops.length - 1 && <small>{line.count} stops in all</small>}
          </li>
        ))}
      </ol>
    </Tile>
  );
}

/* ---------------- Marks ---------------- */

/** SEU's grade cut-offs, from the app. */
const TARGETS = { 'A+': 80, A: 75, 'A-': 70, 'B+': 65 } as const;
type Grade = keyof typeof TARGETS;
const GRADES = Object.keys(TARGETS) as Grade[];
const EARNED = [
  { name: 'Quizzes', got: 17 },
  { name: 'Mid-term', got: 26 },
  { name: 'Assignment', got: 9 },
];
const SO_FAR = EARNED.reduce((sum, e) => sum + e.got, 0);

function MarksTile() {
  const [grade, setGrade] = useState<Grade>('A+');
  const need = TARGETS[grade] - SO_FAR;
  const at = GRADES.indexOf(grade);
  return (
    <Tile
      area="marks"
      title="What does the final have to add?"
      text="Log each quiz, mid and assignment. Pick a grade."
    >
      <div className="ct-need">
        <p>
          <Count value={need} duration={420} stagger={30} className="ct-need-number" />
          <span>
            of 40 in the final
            <br />
            for {grade.startsWith('A') ? 'an' : 'a'} {grade.replace('-', '−')}
          </span>
        </p>
        <div className="ct-grades" style={{ '--at': at } as CSSProperties}>
          <Choice
            name="campus-grade"
            label="Target grade"
            options={GRADES}
            value={grade}
            onChange={setGrade}
            className="ct-segments"
          >
            {(g) => g.replace('-', '−')}
          </Choice>
          {/* the same labels in the selected colours, clipped to the selected one */}
          <span className="ct-segments ct-segments-on" aria-hidden>
            {GRADES.map((g) => (
              <span key={g} className="pick">
                {g.replace('-', '−')}
              </span>
            ))}
          </span>
        </div>
      </div>
      <div className="ct-bar" aria-hidden>
        {EARNED.map((e) => (
          <span key={e.name} style={{ flexGrow: e.got }} />
        ))}
        <span className="ct-bar-final" style={{ flexGrow: 40 }}>
          <i style={{ clipPath: `inset(0 ${100 - need * 2.5}% 0 0 round 8px)` }} />
        </span>
      </div>
      <ul className="ct-legend">
        {EARNED.map((e) => (
          <li key={e.name}>
            {e.name} <b>{e.got}</b>
          </li>
        ))}
        <li>
          So far <b>{SO_FAR} of 60</b>
        </li>
      </ul>
    </Tile>
  );
}

/* ---------------- Forum ---------------- */

function ForumTile() {
  const [liked, setLiked] = useState(false);
  return (
    <Tile
      area="forum"
      title="A forum and chat for SEU."
      text="Ask seniors, share notes and find your batch."
    >
      <Image
        src="/brand/art/onboarding-3.webp"
        alt=""
        width={720}
        height={720}
        sizes="380px"
        className="ct-art"
      />
      <div className="ct-thread">
        <p className="ct-bubble">Anyone have the mid-term syllabus?</p>
        <div className="ct-bubble ct-reply">
          <p>Chapters 1 to 5. Notes are in the files.</p>
          <button
            type="button"
            className="ct-like"
            aria-pressed={liked}
            aria-label="Like this reply"
            onClick={() => setLiked(!liked)}
          >
            <HugeiconsIcon
              icon={FavouriteIcon}
              size={16}
              strokeWidth={2}
              fill={liked ? 'currentColor' : 'none'}
              aria-hidden
            />
            <Count value={liked ? 9 : 8} duration={260} />
          </button>
        </div>
      </div>
    </Tile>
  );
}

/* ---------------- Reminders ---------------- */

const NOTES: Array<[IconSvgElement, string, string, string]> = [
  [Calendar03Icon, 'Class in 15 minutes', 'Data Structures, 10:10 AM', 'now'],
  [Task01Icon, 'Lab report due today', 'Physics lab, 5:00 PM', '1h'],
  [Megaphone01Icon, 'New notice', 'Mid-term schedule is out', '3h'],
];

/** A stack that fans out under the pointer, or on a tap. */
function NotesTile() {
  const [open, setOpen] = useState(false);
  return (
    <Tile
      area="notes"
      title="It remembers, so you don't."
      text="Classes, tasks and notices, on time."
    >
      <button
        type="button"
        className="ct-stack"
        aria-expanded={open}
        aria-label="Example reminders"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
        onClick={(e) => {
          const mouse = (e.nativeEvent as PointerEvent).pointerType === 'mouse';
          if (!mouse) setOpen(!open);
        }}
      >
        {NOTES.map(([icon, title, text, when], i) => (
          <span key={title} className="ct-note" style={index(i)}>
            <span className="ct-note-card">
              <i>
                <HugeiconsIcon icon={icon} size={20} aria-hidden />
              </i>
              <span>
                <b>{title}</b>
                {text}
              </span>
              <small>{when}</small>
            </span>
          </span>
        ))}
      </button>
      <p className="ct-answer">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} aria-hidden />
        Choose which ones you get
      </p>
    </Tile>
  );
}

export function CampusGrid({ lines }: { lines: Line[] }) {
  return (
    <div
      className="ct"
      onKeyDownCapture={(e) => (e.currentTarget.dataset.instant = '')}
      onPointerDownCapture={(e) => delete e.currentTarget.dataset.instant}
    >
      <AppsTile />
      <DonorsTile />
      <StopsTile lines={lines} />
      <MarksTile />
      <ForumTile />
      <NotesTile />
    </div>
  );
}
