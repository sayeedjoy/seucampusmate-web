import type { EducationItem } from '@/lib/resume/types';
import { ItemList, type ListProps } from './ItemList';
import { TextField } from './TextField';

export function EducationSection({ onUpdate, ...list }: ListProps<EducationItem>) {
  return (
    <ItemList {...list} noun="Education" empty="Add your degree, then your HSC and SSC.">
      {(edu) => (
        <>
          <TextField
            id={`${edu.id}-institute`}
            label="Institution"
            value={edu.institute}
            onChange={(e) => onUpdate(edu.id, { institute: e.target.value })}
            placeholder="Southeast University"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${edu.id}-degree`}
              label="Degree or program"
              value={edu.degree}
              onChange={(e) => onUpdate(edu.id, { degree: e.target.value })}
              placeholder="B.Sc. in CSE"
            />
            <TextField
              id={`${edu.id}-year`}
              label="Years"
              value={edu.year}
              onChange={(e) => onUpdate(edu.id, { year: e.target.value })}
              placeholder="2023 - Present"
            />
          </div>
        </>
      )}
    </ItemList>
  );
}
