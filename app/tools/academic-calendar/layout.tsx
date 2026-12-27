import { ToolJsonLd } from '@/components/json-ld';
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("academicCalendar");

export default function AcademicCalendarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolJsonLd page="academicCalendar" />
      {children}
    </>
  );
}
