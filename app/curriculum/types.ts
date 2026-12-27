export interface Course {
  code: string;
  title: string;
  credits: number;
  prerequisite: string;
}

export interface Semester {
  semester: number;
  total_credits: number;
  courses: Course[];
}

export interface CurriculumData {
  program: string;
  total_semesters: number;
  total_credits: number;
  semesters: Semester[];
}
