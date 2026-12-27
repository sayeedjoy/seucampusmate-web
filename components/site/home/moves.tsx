import { Reveal } from '../reveal';
import { MovesTrack, PhoneTurn } from '../scroll';
import { h2, PhoneFrame, wrap } from '../ui';
import { MoveAttendance, MoveCgpa, MoveCovers, MoveNotices } from '../widgets/moves';

const cell = 'h-[486px] w-full shrink-0 desk:w-[456px]';

export function Moves() {
  return (
    <section id="moves" className="py-14 desk:h-[260vh] desk:py-0">
      <div className="flex flex-col gap-8 desk:sticky desk:top-0 desk:h-screen desk:justify-center desk:gap-[45px] desk:overflow-clip desk:pt-14">
        <Reveal className={wrap}>
          <h2 className={`${h2} max-w-[420px]`}>One app for every campus day.</h2>
        </Reveal>
        <div className="hidden px-4 tab:px-7 flat:block tab:hidden!">
          <PhoneTurn from={-1}>
            <PhoneFrame name="notices" />
          </PhoneTurn>
        </div>
        <MovesTrack className="grid gap-4 px-4 tab:grid-cols-2 tab:px-7 desk:flex desk:w-max desk:gap-6 desk:px-0">
          <div className={cell}>
            <MoveCgpa />
          </div>
          <div className={cell}>
            <MoveAttendance />
          </div>
          <div className={cell}>
            <MoveCovers />
          </div>
          <div className={cell}>
            <MoveNotices />
          </div>
        </MovesTrack>
      </div>
    </section>
  );
}
