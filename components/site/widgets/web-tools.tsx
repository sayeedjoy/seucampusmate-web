import Link from 'next/link';
import { ArrowUpRight01Icon, DashboardSquare01Icon } from '@hugeicons/core-free-icons';
import { AppIcon, Glyph } from '../fx/glyph';
import { Piece } from '../fx/piece';
import { tools } from '../tools';

const TOOLS = [tools.cgpa, tools.examRoutine, tools.coverPage, tools.tuition, tools.bloodDonors];

export function WebTools() {
  return (
    <Piece className="biz rv" boxClassName="h-full">
      <div className="t2">
        <b>Web tools</b>
        <span className="live">
          <i />
          Open now
        </span>
      </div>
      {TOOLS.map((t) => (
        <Link key={t.href} href={t.href} className="row tool">
          <AppIcon name={t.icon} size={40} />
          <span>
            {t.name}
            <small>{t.sub}</small>
          </span>
          <Glyph icon={ArrowUpRight01Icon} />
        </Link>
      ))}
      <Link className="newc" href="/tools">
        <Glyph icon={DashboardSquare01Icon} />
        See all web tools
      </Link>
    </Piece>
  );
}
