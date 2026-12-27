import { HackathonBoard } from '@/components/hackathon/hackathon-board';
import { ToolJsonLd } from '@/components/json-ld';
import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/metadata';
import { listHackathonsSplit } from '@/lib/db/hackathons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...createPageMetadata('hackathon'),
  // Exact document <title> (bypasses the root "%s | SEU CampusMate" template).
  title: { absolute: 'Hackathon Tracker Bangladesh' },
};

export default async function HackathonPage() {
  const { upcoming, past } = await listHackathonsSplit();
  // en-CA writes dates as YYYY-MM-DD.
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  return (
    <>
      <ToolJsonLd page="hackathon" />
      <HackathonBoard upcoming={upcoming} past={past} today={today} />
    </>
  );
}
