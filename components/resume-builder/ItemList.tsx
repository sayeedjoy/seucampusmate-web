'use client';

import { Plus, Trash2 } from 'lucide-react';
import { type ReactNode, useRef } from 'react';
import { ToolButton } from '@/components/tools/kit';
import { cn } from '@/lib/utils';
import type { Id } from '@/lib/resume/types';

export type ListProps<T> = {
  items: T[];
  onAdd: () => void;
  onUpdate: (id: Id, patch: Partial<T>) => void;
  onRemove: (id: Id) => void;
};

/** Repeating entries with hairlines between them, an add button, and focus on the entry just added. */
export function ItemList<T extends { id: Id }>({
  items,
  noun,
  empty,
  inline,
  onAdd,
  onRemove,
  children,
}: Pick<ListProps<T>, 'items' | 'onAdd' | 'onRemove'> & {
  noun: string;
  empty: string;
  /** For entries with a single field: the remove button sits beside it, without a heading. */
  inline?: boolean;
  children: (item: T, index: number) => ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);

  const add = () => {
    onAdd();
    requestAnimationFrame(() =>
      list.current?.lastElementChild?.querySelector<HTMLElement>('input')?.focus(),
    );
  };

  const remove = (item: T, index: number) => (
    <ToolButton
      tone="danger"
      square
      aria-label={`Remove ${noun.toLowerCase()} ${index + 1}`}
      onClick={() => onRemove(item.id)}
      className="-mr-3 text-muted-foreground hover:text-destructive"
    >
      <Trash2 aria-hidden="true" />
    </ToolButton>
  );

  return (
    <div>
      {items.length === 0 ? (
        <p className="text-[15px] text-pretty text-muted-foreground">{empty}</p>
      ) : (
        <ul ref={list} className={cn(inline ? 'space-y-2' : 'divide-y divide-border')}>
          {items.map((item, i) =>
            inline ? (
              <li key={item.id} className="flex items-center gap-1">
                <div className="min-w-0 flex-1">{children(item, i)}</div>
                {remove(item, i)}
              </li>
            ) : (
              <li key={item.id} className="pb-6 pt-3 first:pt-0">
                <div className="mb-1 flex items-center justify-between">
                  <h3 className="text-[15px] font-medium text-muted-foreground">
                    {noun} {i + 1}
                  </h3>
                  {remove(item, i)}
                </div>
                <div className="grid gap-4">{children(item, i)}</div>
              </li>
            ),
          )}
        </ul>
      )}
      <ToolButton
        tone="soft"
        onClick={add}
        className={cn((items.length === 0 || inline) && 'mt-4')}
      >
        <Plus aria-hidden="true" />
        Add {noun.toLowerCase()}
      </ToolButton>
    </div>
  );
}
