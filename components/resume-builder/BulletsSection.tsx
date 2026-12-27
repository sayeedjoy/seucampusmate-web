import { control } from '@/components/tools/kit';
import { Input } from '@/components/ui/input';
import type { BulletItem } from '@/lib/resume/types';
import { ItemList, type ListProps } from './ItemList';

/** One line per entry: achievements and certifications. */
export function BulletsSection({
  noun,
  empty,
  placeholder,
  onUpdate,
  ...list
}: ListProps<BulletItem> & { noun: string; empty: string; placeholder: string }) {
  return (
    <ItemList {...list} noun={noun} empty={empty} inline>
      {(bullet, i) => (
        <Input
          aria-label={`${noun} ${i + 1}`}
          value={bullet.text}
          onChange={(e) => onUpdate(bullet.id, { text: e.target.value })}
          placeholder={placeholder}
          className={control}
        />
      )}
    </ItemList>
  );
}
