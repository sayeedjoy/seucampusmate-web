'use client';

import { type ReactNode, useId, useState } from 'react';
import { ResultPanel } from '@/components/calculators/result-panel';
import { control, Field, focus, panel, panelTitle, rise } from '@/components/tools/kit';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { BUS_FEE, calculateFees, type FeeInputs, validate } from './fees';

const FIELDS: Array<{
  name: keyof FeeInputs;
  label: ReactNode;
  hint: string;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
}> = [
  {
    name: 'perCredit',
    label: 'Fee per credit',
    hint: 'In taka, before any waiver.',
    prefix: '৳',
  },
  { name: 'credits', label: 'Total credits', hint: 'You need 12 to keep a waiver active.' },
  { name: 'waiver', label: 'Waiver', hint: 'Enter 0 if you have none.', suffix: '%' },
  {
    name: 'lab',
    label: (
      <>
        Lab fee <span className="font-normal text-muted-foreground">(optional)</span>
      </>
    ),
    hint: 'The waiver does not reduce this.',
    prefix: '৳',
    placeholder: '0',
  },
];

const INSTALLMENTS = [
  { name: '1st installment', share: 'Up to 40% of the full fee' },
  { name: '2nd installment', share: 'Up to 30% of the full fee' },
  { name: '3rd installment', share: 'Whatever is left' },
];

const NEEDED = [
  ['perCredit', 'fee per credit'],
  ['credits', 'credits'],
  ['waiver', 'waiver'],
  ['lab', 'lab fee'],
] as const;

const listing = new Intl.ListFormat('en-GB');

const money = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const taka = (amount: number) => `৳\u202f${money.format(amount).replace(/\.00$/, '')}`;

export default function TuitionCalculator() {
  const scope = useId();
  const [inputs, setInputs] = useState<FeeInputs>({
    perCredit: '',
    credits: '',
    waiver: '',
    lab: '',
  });
  const [left, setLeft] = useState<Partial<Record<keyof FeeInputs, boolean>>>({});
  const [bus, setBus] = useState(false);

  const errors = validate(inputs);
  const needed = NEEDED.filter(([name]) => errors[name]).map(([, label]) => label);
  const result = needed.length === 0 ? calculateFees(inputs, bus) : null;

  return (
    <div className={cn('grid gap-4 desk:grid-cols-[minmax(0,1fr)_400px] desk:items-start', rise)}>
      <section aria-labelledby={`${scope}-title`} className={panel}>
        <h2 id={`${scope}-title`} className={panelTitle}>
          Your semester
        </h2>
        <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
          {FIELDS.map(({ name, label, hint, prefix, suffix, placeholder }) => {
            const id = `${scope}-${name}`;
            const value = inputs[name];
            const error = left[name] || value.length > 1 ? errors[name] : undefined;
            return (
              <Field key={name} label={label} htmlFor={id} hint={hint} error={error}>
                <div className="relative">
                  <Input
                    id={id}
                    inputMode="decimal"
                    autoComplete="off"
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => {
                      if (/^\d*\.?\d*$/.test(e.target.value)) {
                        setInputs({ ...inputs, [name]: e.target.value });
                      }
                    }}
                    onBlur={() => setLeft({ ...left, [name]: true })}
                    aria-invalid={!!error}
                    aria-describedby={`${id}-note`}
                    className={cn(control, 'tabular-nums', prefix && 'pl-8', suffix && 'pr-9')}
                  />
                  {(prefix || suffix) && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'pointer-events-none absolute inset-y-0 flex items-center text-[15px] text-muted-foreground',
                        prefix ? 'left-3.5' : 'right-3.5',
                      )}
                    >
                      {prefix ?? suffix}
                    </span>
                  )}
                </div>
              </Field>
            );
          })}
        </div>

        <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-border pt-5">
          <div>
            <p id={`${scope}-bus`} className="font-medium">
              Include bus fee
            </p>
            <p id={`${scope}-bus-note`} className="mt-0.5 text-sm text-muted-foreground">
              Adds {taka(BUS_FEE)} to the total.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={bus}
            aria-labelledby={`${scope}-bus`}
            aria-describedby={`${scope}-bus-note`}
            onClick={() => setBus(!bus)}
            className={cn(
              'h-8 w-13 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-150 after:absolute after:inset-0',
              bus ? 'bg-primary' : 'bg-muted-foreground/50',
              focus,
            )}
          >
            <span
              className={cn(
                'block size-6 rounded-full bg-white transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                bus && 'translate-x-5',
              )}
            />
          </button>
        </div>
      </section>

      <ResultPanel
        label="Total to pay"
        figure={result && taka(result.total)}
        placeholder={taka(0)}
        note={
          <p className="text-pretty">
            {result
              ? 'This is an estimate. Confirm the amount with the university.'
              : `Enter your ${listing.format(needed)} to see the total.`}
          </p>
        }
      >
        <h3 className="mt-6 font-medium">Installments</h3>
        <ol className="mt-3 divide-y divide-white/15 border-t border-white/15">
          {INSTALLMENTS.map(({ name, share }, i) => {
            const amount = result?.installments[i];
            return (
              <li key={name} className="flex items-center justify-between gap-4 py-3 last:pb-0">
                <span className="min-w-0">
                  <span className="block text-[15px]">{name}</span>
                  <span className="block text-sm text-white/75">{share}</span>
                </span>
                {amount !== undefined && amount < 0.005 ? (
                  <span className="shrink-0 text-[15px] text-white/75">Nothing due</span>
                ) : (
                  <span className="shrink-0 text-lg font-medium tabular-nums">
                    {amount === undefined ? '–' : taka(amount)}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </ResultPanel>
    </div>
  );
}
