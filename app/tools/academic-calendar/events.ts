/** One row as the calendar API sends it. */
export interface AcademicEvent {
  Semester: string;
  Date: string;
  Details: string;
}

export interface CalendarEvent {
  semester: string;
  /** The date as the university wrote it, like "Jan 11 - 15, 2026". */
  date: string;
  details: string;
  /** Exams, payments and fees. */
  important: boolean;
  start: Date | null;
  end: Date | null;
}

export function toCalendarEvent({ Semester, Date: date, Details }: AcademicEvent): CalendarEvent {
  return {
    semester: Semester,
    date,
    details: Details,
    important: isImportantEvent(Details),
    ...parseDateRange(date, semesterYear(Semester)),
  };
}

/** Most dates come without a year, so it is taken from a semester name like "Spring 2026". */
const semesterYear = (semester: string) =>
  Number(semester.match(/\b20\d{2}\b/)?.[0]) || new Date().getFullYear();

function parseEventDate(dateStr: string, defaultYear: number): Date | null {
  try {
    // Clean the date string
    const cleanDateStr = dateStr.trim();

    // Handle date ranges - take the first date
    const singleDateStr = cleanDateStr.split(' - ')[0].trim();

    // Handle different date formats
    const patterns = [
      // Format: "Jan 06", "Feb 03", "March 07", etc.
      { regex: /^(\w{3,9})\s+(\d{1,2})$/, format: 'month day' },
      // Format: "Feb-03", "Mar-20", etc.
      { regex: /^(\w{3,9})-(\d{1,2})$/, format: 'month day' },
      // Format: "January 25, 2026", "Jan 25, 2026"
      { regex: /^(\w{3,9})\s+(\d{1,2}),?\s+(\d{4})$/, format: 'month day year' },
      // Format: "July 21-23" (take first date)
      { regex: /^(\w{3,9})\s+(\d{1,2})-\d{1,2}$/, format: 'month day' },
      // Format: "After 2nd installment payment" (skip these)
      { regex: /^After/, format: 'skip' },
    ];

    for (const pattern of patterns) {
      const match = singleDateStr.match(pattern.regex);
      if (match) {
        if (pattern.format === 'skip') {
          return null;
        }

        const monthStr = match[1];
        const day = parseInt(match[2]);
        let year = defaultYear;

        if (pattern.format === 'month day year') {
          year = parseInt(match[3]);
        }

        // Convert month name to month index
        const monthMap: { [key: string]: number } = {
          jan: 0,
          january: 0,
          feb: 1,
          february: 1,
          mar: 2,
          march: 2,
          apr: 3,
          april: 3,
          may: 4,
          jun: 5,
          june: 5,
          jul: 6,
          july: 6,
          aug: 7,
          august: 7,
          sep: 8,
          sept: 8,
          september: 8,
          oct: 9,
          october: 9,
          nov: 10,
          november: 10,
          dec: 11,
          december: 11,
        };

        const monthIndex = monthMap[monthStr.toLowerCase()];
        if (monthIndex !== undefined && day >= 1 && day <= 31) {
          return new Date(year, monthIndex, day);
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error parsing date:', dateStr, error);
    return null;
  }
}

function parseDateRange(
  dateStr: string,
  defaultYear: number,
): { start: Date | null; end: Date | null } {
  try {
    const cleanDateStr = dateStr.trim();

    // Case 1: Same-month compact range like "July 21-23" or with optional year at end
    const sameMonthCompact = cleanDateStr.match(
      /^(\w{3,9})\s+(\d{1,2})-(\d{1,2})(?:,\s*(\d{4}))?$/,
    );
    if (sameMonthCompact) {
      const monthStr = sameMonthCompact[1];
      const startDay = parseInt(sameMonthCompact[2]);
      const endDay = parseInt(sameMonthCompact[3]);
      const year = sameMonthCompact[4] ? parseInt(sameMonthCompact[4]) : defaultYear;
      const start = parseEventDate(`${monthStr} ${startDay}, ${year}`, defaultYear);
      const end = parseEventDate(`${monthStr} ${endDay}, ${year}`, defaultYear);
      return { start, end };
    }

    // Case 2: Range separated with spaces around dash: "March 27 - April 06" or "Jan 11 - 15, 2026"
    if (cleanDateStr.includes(' - ')) {
      const [rawStart, rawEnd] = cleanDateStr.split(' - ');
      let startStr = rawStart.trim();
      let endStr = rawEnd.trim();

      // Try to detect month and year from start
      const startWithYear = startStr.match(/^(\w{3,9})\s+(\d{1,2}),\s*(\d{4})$/);
      const startWithMonthOnly = startStr.match(/^(\w{3,9})\s+(\d{1,2})$/);
      let startYear = defaultYear;
      let startMonth: string | null = null;
      let startDay: number | null = null;
      if (startWithYear) {
        startMonth = startWithYear[1];
        startDay = parseInt(startWithYear[2]);
        startYear = parseInt(startWithYear[3]);
      } else if (startWithMonthOnly) {
        startMonth = startWithMonthOnly[1];
        startDay = parseInt(startWithMonthOnly[2]);
      }

      // End part may be just day, or day with year, or full month day[, year]
      let endYearUsed: number | null = null;
      const endHasMonth = /[A-Za-z]/.test(endStr);
      if (!endHasMonth && startMonth) {
        // Extract possible day and optional year like "15, 2026" or just "15"
        const m = endStr.match(/^(\d{1,2})(?:,\s*(\d{4}))?$/);
        if (m) {
          const endDay = parseInt(m[1]);
          endYearUsed = m[2] ? parseInt(m[2]) : startYear;
          endStr = `${startMonth} ${endDay}, ${endYearUsed}`;
        }
      } else {
        // Try to read year explicitly from endStr if present
        const endWithYear = endStr.match(/^(\w{3,9})\s+(\d{1,2}),\s*(\d{4})$/);
        if (endWithYear) {
          endYearUsed = parseInt(endWithYear[3]);
        }
      }

      // If end contains an explicit year and start lacks one, align start year to end year
      if (!startWithYear && startMonth && startDay !== null && endYearUsed) {
        startStr = `${startMonth} ${startDay}, ${endYearUsed}`;
      }

      const start = parseEventDate(startStr, defaultYear);
      const end = parseEventDate(endStr, defaultYear);
      // "Dec 28 - Jan 03" ends in the next year
      if (start && end && end < start) end.setFullYear(end.getFullYear() + 1);
      return { start, end };
    }

    // Case 3: Single date
    const singleDate = parseEventDate(cleanDateStr, defaultYear);
    return { start: singleDate, end: singleDate };
  } catch (error) {
    console.error('Error parsing date range:', dateStr, error);
    return { start: null, end: null };
  }
}

function isImportantEvent(eventDetails: string) {
  const details = eventDetails.toLowerCase();
  return (
    details.includes('payment') ||
    details.includes('exam') ||
    details.includes('fee') ||
    details.includes('tuition') ||
    details.includes('installment') ||
    details.includes('final') ||
    details.includes('midterm') ||
    details.includes('test')
  );
}

export const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));

/** Whole days from today, negative in the past. */
export const daysUntil = (date: Date) =>
  Math.round((date.getTime() - startOfToday().getTime()) / 86_400_000);

export const isPast = (event: CalendarEvent) => event.end !== null && daysUntil(event.end) < 0;

export const eventsOn = (events: CalendarEvent[], day: Date) =>
  events.filter(({ start, end }) => start && end && day >= start && day <= end);

export interface EventMonth {
  label: string;
  past: boolean;
  events: CalendarEvent[];
}

/** Events in date order under their month. Dates that aren't fixed yet come last. */
export function groupByMonth(events: CalendarEvent[]): EventMonth[] {
  const months = new Map<string, EventMonth>();
  const sorted = [...events].sort(
    (a, b) => (a.start?.getTime() ?? Infinity) - (b.start?.getTime() ?? Infinity) || 0,
  );
  for (const event of sorted) {
    const label =
      event.start?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) ??
      'No fixed date';
    const month = months.get(label) ?? { label, past: true, events: [] };
    month.events.push(event);
    month.past &&= isPast(event);
    months.set(label, month);
  }
  return [...months.values()];
}

/** Old dates shown only when the calendar can't be loaded and nothing is cached. */
export const FALLBACK_DATA: AcademicEvent[] = [
  {
    Semester: 'Spring 2025',
    Date: 'Jan 06 - 09',
    Details: 'Pre-registration for Spring 2025',
  },
  {
    Semester: 'Spring 2025',
    Date: 'Feb 03',
    Details: 'Classes begin for Spring 2025',
  },
  {
    Semester: 'Spring 2025',
    Date: 'Feb 17',
    Details: 'Last day for course add/drop',
  },
  {
    Semester: 'Spring 2025',
    Date: 'Mar 15',
    Details: 'Mid-term examinations begin',
  },
  {
    Semester: 'Spring 2025',
    Date: 'Apr 10',
    Details: 'Registration for Summer 2025',
  },
  {
    Semester: 'Spring 2025',
    Date: 'May 30',
    Details: 'Classes end for Spring 2025',
  },
  {
    Semester: 'Spring 2025',
    Date: 'Jun 05',
    Details: 'Final examinations end',
  },
  {
    Semester: 'Summer 2025',
    Date: 'Jun 16',
    Details: 'Classes begin for Summer 2025',
  },
  {
    Semester: 'Summer 2025',
    Date: 'Jul 15',
    Details: 'Mid-term examinations',
  },
  {
    Semester: 'Summer 2025',
    Date: 'Aug 30',
    Details: 'Classes end for Summer 2025',
  },
  {
    Semester: 'Fall 2025',
    Date: 'Sep 01',
    Details: 'Pre-registration for Fall 2025',
  },
  {
    Semester: 'Fall 2025',
    Date: 'Sep 15',
    Details: 'Classes begin for Fall 2025',
  },
];
