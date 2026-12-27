import type { AppIconName } from './fx/glyph';

export type Tool = { href: string; icon: AppIconName; name: string; sub: string };

/** Every tool that works in a browser. App-only tools and placeholder pages stay out. */
export const tools = {
  cgpa: {
    href: '/tools/cgpa-calculator',
    icon: 'cgpa',
    name: 'CGPA calculator',
    sub: 'Semester and overall',
  },
  tuition: {
    href: '/tools/tuition-calculator',
    icon: 'tuition',
    name: 'Tuition calculator',
    sub: 'Fees and installments',
  },
  assessments: {
    href: '/tools/assessment-tracking',
    icon: 'marks',
    name: 'Assessment tracker',
    sub: 'Marks needed on the final',
  },
  examRoutine: {
    href: '/tools/exam-routine',
    icon: 'exams',
    name: 'Exam routine',
    sub: 'Search by course code',
  },
  academicCalendar: {
    href: '/tools/academic-calendar',
    icon: 'routine',
    name: 'Academic calendar',
    sub: 'Key dates by semester',
  },
  bus: { href: '/bus', icon: 'bus', name: 'Bus routes', sub: 'Every stop on a map' },
  courseCatalog: {
    href: '/course-catalog',
    icon: 'search',
    name: 'Course catalog',
    sub: 'Topics and prerequisites',
  },
  curriculum: {
    href: '/curriculum',
    icon: 'curriculum',
    name: 'Curriculum',
    sub: 'CSE courses by semester',
  },
  coverPage: {
    href: '/tools/coverpage',
    icon: 'cover-page',
    name: 'Cover page generator',
    sub: 'Export as PDF',
  },
  resume: {
    href: '/tools/resume-builder',
    icon: 'questions',
    name: 'Resume builder',
    sub: 'Fill in, save as PDF',
  },
  bloodDonors: {
    href: '/tools/blood-donors',
    icon: 'donors',
    name: 'Blood donors',
    sub: 'Search by group',
  },
  cp: {
    href: '/cp',
    icon: 'cp-ranking',
    name: 'CP leaderboard',
    sub: 'Ranked by Codeforces rating',
  },
  hackathons: {
    href: '/hackathon',
    icon: 'mentors',
    name: 'Hackathons',
    sub: 'Events across Bangladesh',
  },
} as const satisfies Record<string, Tool>;

export const toolGroups: ReadonlyArray<{ title: string; tools: readonly Tool[] }> = [
  { title: 'Grades and fees', tools: [tools.cgpa, tools.tuition, tools.assessments] },
  { title: 'Dates and travel', tools: [tools.examRoutine, tools.academicCalendar, tools.bus] },
  {
    title: 'Courses and documents',
    tools: [tools.courseCatalog, tools.curriculum, tools.coverPage, tools.resume],
  },
  { title: 'Community', tools: [tools.bloodDonors, tools.cp, tools.hackathons] },
];
