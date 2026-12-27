import {
  Bus01Icon,
  Calendar03Icon,
  HeartHandshakeIcon,
  Mortarboard02Icon,
  Sun03Icon,
} from '@hugeicons/core-free-icons';
import { AppIcon, Glyph } from '../fx/glyph';
import { Piece } from '../fx/piece';
import { siteConfig } from '@/site.config';

const order = (n: number) => ({ '--d': n }) as React.CSSProperties;

export function AboutNumbers() {
  return (
    <Piece scope="fxa" className="nums">
      <div className="card rv">
        <b data-to="10" data-suf="K+">
          10K+
        </b>
        <p>downloads on Google Play</p>
      </div>
      <div className="card rv" style={order(1)}>
        <b data-to="7" data-suf="K+">
          7K+
        </b>
        <p>active users</p>
      </div>
      <div className="card lime rv" style={order(2)}>
        <b data-to="4.9" data-dec="1">
          4.9
        </b>
        <p>average rating on Google Play</p>
      </div>
      <div className="card dark rv" style={order(3)}>
        <b data-to="15" data-suf="+">
          15+
        </b>
        <p>campus tools in one place</p>
      </div>
    </Piece>
  );
}

export function AboutBeliefs() {
  const { business } = siteConfig;
  return (
    <Piece scope="fxa" className="bento">
      <div className="card bx b-a rv">
        <div className="bt">
          <h3>The day on one screen</h3>
          <p>
            Open the app in the morning and know what is next, what is due and when the bus leaves.
          </p>
        </div>
        <div className="calm">
          <div className="cn">
            <span className="ci">
              <Glyph icon={Sun03Icon} />
            </span>
            <div>
              <b>Good morning</b>
              <small>Your day at SEU</small>
            </div>
            <em>8:00</em>
          </div>
          <div className="cg">
            <div>
              <small>Classes today</small>
              <b>3</b>
            </div>
            <div>
              <small>Attendance</small>
              <b>86%</b>
            </div>
          </div>
          <div className="cbar">
            <i style={{ '--w': '62%' } as React.CSSProperties} />
          </div>
          <div className="cl">
            <span>On track</span>
            <span>Week 8 of 13</span>
          </div>
          <div className="crow">
            <span className="ci s">
              <Glyph icon={Mortarboard02Icon} />
            </span>
            <div>
              <b>Data Structures</b>
              <small>Next class</small>
            </div>
            <em>10:10 AM</em>
          </div>
          <div className="crow">
            <span className="ci s">
              <Glyph icon={Calendar03Icon} />
            </span>
            <div>
              <b>Linear Algebra quiz</b>
              <small>This week</small>
            </div>
            <em>Thu</em>
          </div>
          <div className="crow">
            <span className="ci s">
              <Glyph icon={Bus01Icon} />
            </span>
            <div>
              <b>Bus from Banani</b>
              <small>Someone is sharing it live</small>
            </div>
            <em className="in">On the way</em>
          </div>
        </div>
      </div>
      <div className="card lime bx b-b rv" style={order(1)}>
        <div className="bt">
          <h3>Honest pricing</h3>
          <p>Every core tool is free. Premium is paid once and never renews.</p>
        </div>
        <div className="fee">
          <div>
            <span>Core tools</span>
            <b>Free</b>
          </div>
          <div>
            <span>Renewal</span>
            <b>None</b>
          </div>
          <div>
            <span>Refund window</span>
            <b>{business.refundWindowDays} days</b>
          </div>
          <div className="tot">
            <span>Premium, once</span>
            <b>${business.price}</b>
          </div>
        </div>
      </div>
      <div className="card dark bx b-c rv" style={order(2)}>
        <div className="lk">
          <span className="lr" />
          <span className="lr r2" />
          <AppIcon name="lock" size={40} className="rounded-[13px]" />
        </div>
        <div className="bt">
          <h3>Your data stays yours</h3>
          <p>We don&apos;t sell it. Ask us for a copy or to delete it.</p>
        </div>
        <div className="frz">
          <span>Sell my data</span>
          <span className="sw" role="img" aria-label="Off">
            <i />
          </span>
        </div>
      </div>
      <div className="card bx b-d rv" style={order(3)}>
        <div className="bt">
          <h3>Built by students</h3>
          <p>Made at SEU, in the open, by people who use it every day.</p>
        </div>
        <div className="mem2">
          <span className="ci">
            <Glyph icon={HeartHandshakeIcon} />
          </span>
          <div>
            <b>Open source</b>
            <small>The website code is on GitHub</small>
          </div>
        </div>
      </div>
    </Piece>
  );
}
