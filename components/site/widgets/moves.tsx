import Image from 'next/image';
import {
  ArrowDataTransferVerticalIcon,
  CalendarRemove01Icon,
  CreditCardIcon,
  Megaphone01Icon,
  Mortarboard02Icon,
} from '@hugeicons/core-free-icons';
import { Glyph } from '../fx/glyph';
import { Piece } from '../fx/piece';

const TREND =
  'M0 46 C18 44 30 34 46 36 S74 22 92 26 S120 40 138 30 S166 12 184 16 S212 26 230 14 L260 8';

/** (90 credits x 3.62 + 15 x 3.83) / 105 = 3.65 */
export function MoveCgpa() {
  return (
    <Piece className="mv">
      <div className="tx">
        <h3>Plan the CGPA you want</h3>
        <p>Pick a target and get the GPA this semester has to bring.</p>
      </div>
      <div className="wg fx fx2">
        <div className="fxc">
          <div className="fxh">
            <span>CGPA trend</span>
            <b>
              3.62 <em>▲ 0.08</em>
            </b>
          </div>
          <div className="fxw">
            <span className="fxe" />
            <svg className="fxs" viewBox="0 0 260 56" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="mc-a" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#45C2A8" stopOpacity=".22" />
                  <stop offset="1" stopColor="#45C2A8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${TREND} L260 56 L0 56Z`} fill="url(#mc-a)" />
              <path
                className="fxp"
                pathLength={100}
                d={TREND}
                fill="none"
                stroke="#1F9A7A"
                strokeWidth="2.4"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        <div className="cur">
          <span>
            <small>Your target</small>3.65
          </span>
          <b>
            <i className="fl us">A</i>CGPA
          </b>
        </div>
        <div className="fxm">
          <Glyph icon={ArrowDataTransferVerticalIcon} className="sw" />
        </div>
        <div className="cur">
          <span>
            <small>You need</small>3.83
          </span>
          <b>
            <i className="fl eu">15</i>Credits
          </b>
        </div>
      </div>
    </Piece>
  );
}

const BARS = [72, 88, 60, 80, 96, 76, 68];

export function MoveAttendance() {
  return (
    <Piece className="mv">
      <div className="tx">
        <h3>Know what you can miss</h3>
        <p>Attendance for every course, and how many classes you have to spare.</p>
      </div>
      <div className="wg sp">
        <div className="top">
          <b>86%</b>
          <span>3 classes to spare above the 75% line</span>
        </div>
        <div className="bars3">
          {BARS.map((h, i) => (
            <i key={i} className={h === 96 ? 'on' : undefined} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </Piece>
  );
}

export function MoveCovers() {
  return (
    <Piece className="mv">
      <div className="tx">
        <h3>Covers worth handing in</h3>
        <p>Eight print-ready designs with your name, course and faculty in place.</p>
      </div>
      <div className="wg covers">
        {['emerald', 'heritage', 'campus-night'].map((d) => (
          <Image key={d} src={`/brand/covers/${d}.webp`} alt="" width={354} height={501} />
        ))}
      </div>
    </Piece>
  );
}

const NOTICES = [
  { icon: Megaphone01Icon, title: 'Mid-term exam notice', sub: 'Exam office', tag: 'New' },
  { icon: CreditCardIcon, title: 'Second installment due', sub: 'Tuition fees', tag: 'Fee' },
  { icon: Mortarboard02Icon, title: 'Course add and drop', sub: 'Registration', tag: 'Open' },
  { icon: CalendarRemove01Icon, title: 'University closed', sub: 'Public holiday', tag: 'Holiday' },
];

export function MoveNotices() {
  return (
    <Piece className="mv">
      <div className="tx">
        <h3>Notices, the moment they land</h3>
        <p>Every university notice in one searchable list, with an alert for each.</p>
      </div>
      <div className="wg nt">
        <p className="nth">
          <span>
            <i />
            University notices
          </span>
          <b>All caught up</b>
        </p>
        {NOTICES.map((n) => (
          <div key={n.title}>
            <Glyph icon={n.icon} />
            <span>
              {n.title}
              <small>{n.sub}</small>
            </span>
            <b>{n.tag}</b>
          </div>
        ))}
      </div>
    </Piece>
  );
}
