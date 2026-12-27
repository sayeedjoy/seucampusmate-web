import type { LinkItem } from '@/lib/resume/types';
import { ItemList, type ListProps } from './ItemList';
import { TextField } from './TextField';

export function SocialLinksSection({ onUpdate, ...list }: ListProps<LinkItem>) {
  return (
    <ItemList {...list} noun="Link" empty="Add your LinkedIn, GitHub or portfolio.">
      {(link) => (
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
          <TextField
            id={`${link.id}-platform`}
            label="Site"
            value={link.platform}
            onChange={(e) => onUpdate(link.id, { platform: e.target.value })}
            placeholder="LinkedIn"
          />
          <TextField
            id={`${link.id}-url`}
            label="Address"
            inputMode="url"
            autoCapitalize="none"
            value={link.url}
            onChange={(e) => onUpdate(link.id, { url: e.target.value })}
            placeholder="linkedin.com/in/yourname"
          />
        </div>
      )}
    </ItemList>
  );
}
