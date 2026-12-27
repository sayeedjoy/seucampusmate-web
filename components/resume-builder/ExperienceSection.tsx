import type { ExperienceItem } from '@/lib/resume/types';
import { ItemList, type ListProps } from './ItemList';
import { TextAreaField, TextField } from './TextField';

export function ExperienceSection({ onUpdate, ...list }: ListProps<ExperienceItem>) {
  return (
    <ItemList {...list} noun="Experience" empty="Add a job, internship, club role or volunteering.">
      {(exp) => (
        <>
          <TextField
            id={`${exp.id}-org`}
            label="Organization or company"
            value={exp.org}
            onChange={(e) => onUpdate(exp.id, { org: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${exp.id}-role`}
              label="Role"
              value={exp.role}
              onChange={(e) => onUpdate(exp.id, { role: e.target.value })}
            />
            <TextField
              id={`${exp.id}-duration`}
              label="Dates"
              value={exp.duration}
              onChange={(e) => onUpdate(exp.id, { duration: e.target.value })}
              placeholder="2024 - Present"
            />
          </div>
          <TextAreaField
            id={`${exp.id}-details`}
            label="What you did"
            value={exp.details}
            onChange={(e) => onUpdate(exp.id, { details: e.target.value })}
            placeholder="Your main responsibilities and results"
          />
        </>
      )}
    </ItemList>
  );
}
