import { differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';

/** '2027-03-14', '2027-03-16' → '14 to 16 March 2027'. Unreadable dates come back as they are. */
export function formatEventDates(startIso: string, endIso: string | null) {
  const start = parseISO(startIso);
  if (!isValid(start)) return startIso;
  const end = endIso && endIso !== startIso ? parseISO(endIso) : null;
  if (!end || !isValid(end)) return format(start, 'd MMMM yyyy');
  if (startIso.slice(0, 7) === endIso!.slice(0, 7)) {
    return `${format(start, 'd')} to ${format(end, 'd MMMM yyyy')}`;
  }
  const sameYear = start.getFullYear() === end.getFullYear();
  return `${format(start, sameYear ? 'd MMM' : 'd MMM yyyy')} to ${format(end, 'd MMM yyyy')}`;
}

/** Calendar days from `today` to the event, both as 'YYYY-MM-DD'. Null when the date is unreadable. */
export function daysUntil(eventDate: string, today: string) {
  const days = differenceInCalendarDays(parseISO(eventDate), parseISO(today));
  return Number.isNaN(days) ? null : days;
}
