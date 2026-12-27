export interface Course {
  id: number;
  name: string;
  credit: string;
  grade: string;
}

export const MAX_COURSES = 10;

export const CREDITS = [
  { value: '1', label: '1 credit' },
  { value: '3', label: '3 credits' },
];

export const GRADES = [
  { value: '4.0', letter: 'A+' },
  { value: '3.75', letter: 'A' },
  { value: '3.5', letter: 'A-' },
  { value: '3.25', letter: 'B+' },
  { value: '3.0', letter: 'B' },
  { value: '2.75', letter: 'B-' },
  { value: '2.5', letter: 'C+' },
  { value: '2.25', letter: 'C' },
  { value: '2.0', letter: 'D' },
  { value: '0.0', letter: 'F' },
];

const BANDS = [
  { min: 4, letter: 'A+', remarks: 'Outstanding' },
  { min: 3.75, letter: 'A', remarks: 'Excellent' },
  { min: 3.5, letter: 'A-', remarks: 'Quite Excellent' },
  { min: 3.25, letter: 'B+', remarks: 'Very Good' },
  { min: 3, letter: 'B', remarks: 'Good' },
  { min: 2.75, letter: 'B-', remarks: 'Quite Good' },
  { min: 2.5, letter: 'C+', remarks: 'Above Average' },
  { min: 2.25, letter: 'C', remarks: 'Average' },
  { min: 2, letter: 'D', remarks: 'Poor' },
  { min: 0, letter: 'F', remarks: 'Fail' },
];

export const isComplete = (course: Course) => course.credit !== '' && course.grade !== '';

export const pointsOf = (course: Course) => parseFloat(course.credit) * parseFloat(course.grade);

/** Null until every course has both credits and a grade. */
export function calculateCgpa(courses: Course[]) {
  if (!courses.every(isComplete)) return null;
  const credits = courses.reduce((sum, course) => sum + parseFloat(course.credit), 0);
  const points = courses.reduce((sum, course) => sum + pointsOf(course), 0);
  const cgpa = points / credits;
  const { letter, remarks } = BANDS.find((band) => cgpa >= band.min)!;
  return { cgpa, credits, points, letter, remarks };
}
