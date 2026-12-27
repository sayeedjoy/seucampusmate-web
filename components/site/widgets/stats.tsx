import { Layers01Icon, StarIcon } from '@hugeicons/core-free-icons';
import { AppIcon, Glyph, type AppIconName } from '../fx/glyph';
import { Piece } from '../fx/piece';

const TOASTS: Array<[AppIconName, string, string]> = [
  ['bus', 'Bus', 'is on its way to campus'],
  ['notices', 'Notice', 'published just now'],
  ['class-routine', 'Class', 'starts in 15 minutes'],
  ['exams', 'Exam', 'routine is out'],
];
const LINE =
  'M0 176 C60 170 90 150 140 152 S230 128 280 120 S360 112 410 82 S500 56 530 44 L570 26';

export function StatDownloads() {
  return (
    <Piece className="st1 rv">
      <div className="k1top">
        <span className="kchip">
          <i />
          On Google Play
        </span>
        <div className="ktoast">
          {TOASTS.map(([icon, a, b], i) => (
            <span key={a} data-toast="" hidden={i > 0}>
              <AppIcon name={icon} size={32} />
              <span>
                <b>{a}</b> {b}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="kline" aria-hidden="true">
        <svg viewBox="0 0 600 200" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sd-a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0B1F1B" stopOpacity=".14" />
              <stop offset="1" stopColor="#0B1F1B" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="ka" d={`${LINE} L570 200 L0 200Z`} fill="url(#sd-a)" />
          <path
            className="kl"
            pathLength={100}
            d={LINE}
            fill="none"
            stroke="#0B1F1B"
            strokeWidth="3"
          />
        </svg>
        <span className="kdot" />
        <span className="ktip">7K+ active users</span>
      </div>
      <div className="k1bot">
        <div className="avs">
          {(['routine', 'bus', 'cgpa', 'chat'] as const).map((n) => (
            <AppIcon key={n} name={n} size={58} />
          ))}
        </div>
        <div>
          <div className="num" data-to="10" data-suf="K+">
            10K+
          </div>
          <p>downloads on Google Play, and still counting.</p>
        </div>
      </div>
    </Piece>
  );
}

export function StatRating() {
  return (
    <Piece className="st2 rv">
      <div className="k2top">
        <div>
          <div className="stars">
            {Array.from({ length: 5 }, (_, i) => (
              <Glyph key={i} icon={StarIcon} fill />
            ))}
          </div>
          <div className="k2n">
            <span className="num" data-to="4.9" data-dec="1">
              4.9
            </span>
            <em>/5</em>
          </div>
        </div>
      </div>
      <blockquote className="k2q">
        “Its student friendly and very helpful for the students.”
        <cite>Munim Mubassir, Google Play</cite>
      </blockquote>
    </Piece>
  );
}

export function StatTools() {
  return (
    <Piece className="st4 rv">
      <div className="k4race" aria-hidden="true">
        <AppIcon name="routine" size={44} />
        <div className="k4dots">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="k4to">
          <AppIcon name="bus" size={44} />
          <span className="on" />
        </div>
      </div>
      <div>
        <div className="k4n">
          <Glyph icon={Layers01Icon} />
          <span className="num k4t" data-to="15" data-suf="+">
            15+
          </span>
        </div>
        <p>campus tools in a single app</p>
      </div>
    </Piece>
  );
}
