import type { ProjectItem } from '@/lib/resume/types';
import { ItemList, type ListProps } from './ItemList';
import { TextAreaField, TextField } from './TextField';

export function ProjectsSection({ onUpdate, ...list }: ListProps<ProjectItem>) {
  return (
    <ItemList {...list} noun="Project" empty="Add a project, lab work or activity.">
      {(project) => (
        <>
          <TextField
            id={`${project.id}-name`}
            label="Title"
            value={project.name}
            onChange={(e) => onUpdate(project.id, { name: e.target.value })}
          />
          <TextAreaField
            id={`${project.id}-description`}
            label="Description"
            value={project.description}
            onChange={(e) => onUpdate(project.id, { description: e.target.value })}
            placeholder="What you did and how it turned out"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${project.id}-tools`}
              label="Tools or methods (optional)"
              value={project.tools}
              onChange={(e) => onUpdate(project.id, { tools: e.target.value })}
            />
            <TextField
              id={`${project.id}-link`}
              label="Link (optional)"
              inputMode="url"
              autoCapitalize="none"
              value={project.link}
              onChange={(e) => onUpdate(project.id, { link: e.target.value })}
            />
          </div>
        </>
      )}
    </ItemList>
  );
}
