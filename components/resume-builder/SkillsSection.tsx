import type { ResumeData } from '@/lib/resume/types';
import type { OnField } from './PersonalInfoSection';
import { TextField } from './TextField';

export function SkillsSection({ data, onField }: { data: ResumeData; onField: OnField }) {
  return (
    <div className="grid gap-4">
      <TextField
        id="resume-technical"
        label="Technical skills"
        value={data.technicalSkills}
        onChange={onField('technicalSkills')}
        placeholder="Excel, PowerPoint, Python, MATLAB"
      />
      <TextField
        id="resume-soft"
        label="Soft skills"
        value={data.softSkills}
        onChange={onField('softSkills')}
        placeholder="Communication, Teamwork"
      />
      <TextField
        id="resume-languages"
        label="Languages"
        value={data.languages}
        onChange={onField('languages')}
        placeholder="Bangla (Native), English (Professional)"
      />
    </div>
  );
}
