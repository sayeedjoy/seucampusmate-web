import type { CSSProperties, ReactNode } from 'react';
import './choice.css';

/** A radio group whose options are drawn by the caller. */
export function Choice<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
  className,
  children,
  state,
  before,
}: {
  name: string;
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  className: string;
  children: (v: T) => ReactNode;
  state?: (v: T) => string | undefined;
  before?: ReactNode;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={className}>
      {before}
      {options.map((o, i) => (
        <label
          key={o}
          className="pick"
          data-state={state?.(o)}
          style={{ '--i': i } as CSSProperties}
        >
          <input
            type="radio"
            name={name}
            value={o}
            checked={o === value}
            onChange={() => onChange(o)}
          />
          {children(o)}
        </label>
      ))}
    </div>
  );
}
