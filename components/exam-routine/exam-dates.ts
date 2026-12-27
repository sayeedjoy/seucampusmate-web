import type { ExamResult } from '@/lib/exam-utils';

export function parseExamDate(dateString: string): Date | null {
  if (!dateString || !dateString.trim()) return null;
  const clean = dateString.trim();
  let date: Date | null = null;

  const parts = clean.split(/[\/\-\.]/);
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    if (
      !isNaN(day) &&
      !isNaN(month) &&
      !isNaN(year) &&
      day >= 1 &&
      day <= 31 &&
      month >= 0 &&
      month <= 11 &&
      year >= 1900
    ) {
      date = new Date(year, month, day);
      if (date.getDate() !== day || date.getMonth() !== month || date.getFullYear() !== year)
        date = null;
    }
  }
  if (!date || isNaN(date.getTime())) {
    const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
      const y = parseInt(isoMatch[1], 10);
      const m = parseInt(isoMatch[2], 10) - 1;
      const d = parseInt(isoMatch[3], 10);
      date = new Date(y, m, d);
    }
  }
  if (!date || isNaN(date.getTime())) {
    const usMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (usMatch) {
      const m = parseInt(usMatch[1], 10) - 1;
      const d = parseInt(usMatch[2], 10);
      const y = parseInt(usMatch[3], 10);
      if (m >= 0 && m <= 11 && d >= 1 && d <= 31) date = new Date(y, m, d);
    }
  }
  if (!date || isNaN(date.getTime())) date = new Date(clean);
  return date && !isNaN(date.getTime()) ? date : null;
}

export function formatExamDate(dateString: string) {
  if (!dateString || dateString.trim() === '') return 'Date TBD';
  const date = parseExamDate(dateString);
  if (!date) return dateString.trim();
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const formatExamTime = (startTime: string, endTime: string) => `${startTime} - ${endTime}`;

/** Whole days from today to the exam, negative once it is over, null when the date is not set. */
export function daysUntil(dateString: string): number | null {
  const examDate = parseExamDate(dateString);
  if (!examDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  examDate.setHours(0, 0, 0, 0);
  return Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/** Minutes since midnight for "10:30 AM", or null when the time is not in that form. */
export function minutesOf(time: string): number | null {
  const match = time?.trim().match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!match) return null;
  return (
    ((Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(match[2])
  );
}

export function sortExams(exams: ExamResult[]): ExamResult[] {
  // Sort by date and time chronologically
  return [...exams].sort((a, b) => {
    try {
      // Parse date and time into a comparable format
      const parseExamDateTime = (dateStr: string, timeStr: string): Date => {
        const cleanDate = dateStr.trim();
        const cleanTime = timeStr.trim();

        // Parse date - handle DD/MM/YYYY or similar formats
        const dateParts = cleanDate.split(/[\/\-\.]/);
        if (dateParts.length === 3) {
          // Determine format by checking which part is likely the year
          let day: number, month: number, year: number;

          if (dateParts[2].length === 4) {
            // Format: DD/MM/YYYY or MM/DD/YYYY
            day = parseInt(dateParts[0], 10);
            month = parseInt(dateParts[1], 10) - 1; // JS months are 0-based
            year = parseInt(dateParts[2], 10);
          } else if (dateParts[0].length === 4) {
            // Format: YYYY/MM/DD
            year = parseInt(dateParts[0], 10);
            month = parseInt(dateParts[1], 10) - 1;
            day = parseInt(dateParts[2], 10);
          } else {
            // Default to DD/MM/YYYY
            day = parseInt(dateParts[0], 10);
            month = parseInt(dateParts[1], 10) - 1;
            year = parseInt(dateParts[2], 10);
            // Assume 2-digit year
            if (year < 100) {
              year += 2000;
            }
          }

          const datetime = new Date(year, month, day);

          // Add time if provided
          if (cleanTime) {
            const timeParts = cleanTime.split(':');
            if (timeParts.length >= 2) {
              const hours = parseInt(timeParts[0], 10);
              const minutes = parseInt(timeParts[1], 10);
              if (!isNaN(hours) && !isNaN(minutes)) {
                datetime.setHours(hours, minutes, 0, 0);
              }
            }
          }

          return datetime;
        }

        // Fallback: try direct parsing
        return new Date(cleanDate + ' ' + cleanTime);
      };

      const dateA = parseExamDateTime(a.date, a.startTime);
      const dateB = parseExamDateTime(b.date, b.startTime);

      // Handle invalid dates
      const isValidA = !isNaN(dateA.getTime());
      const isValidB = !isNaN(dateB.getTime());

      if (!isValidA && !isValidB) {
        return a.courseCode.localeCompare(b.courseCode);
      }
      if (!isValidA) return 1;
      if (!isValidB) return -1;

      // Sort chronologically (ascending order)
      return dateA.getTime() - dateB.getTime();
    } catch (error) {
      console.error('Date parsing error:', error);
      return a.courseCode.localeCompare(b.courseCode);
    }
  });
}
