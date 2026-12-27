import { RefreshCw } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { control, Field, panelTitle, ToolButton } from '@/components/tools/kit';
import { cn } from '@/lib/utils';

const TRIES = 3;

const random = (from: number, count: number) => Math.floor(Math.random() * count) + from;

function newQuestion() {
  switch (random(0, 3)) {
    case 0: {
      const [a, b] = [random(1, 20), random(1, 20)];
      return { text: `${a} + ${b}`, answer: a + b };
    }
    case 1: {
      const [a, b] = [random(10, 20), random(1, 10)];
      return { text: `${a} − ${b}`, answer: a - b };
    }
    default: {
      const [a, b] = [random(1, 10), random(1, 10)];
      return { text: `${a} × ${b}`, answer: a * b };
    }
  }
}

/** A sum to solve before a number is shown, so numbers can't be collected by a script. */
export function NumberCheck({
  name,
  open,
  onOpenChange,
  onPass,
  onClosed,
}: {
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPass: () => void;
  onClosed: (event: Event) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={onClosed}
        className="z-[10000] block rounded-3xl p-5 text-base sm:max-w-md sm:p-6 dark:bg-card [&>[data-slot=dialog-close]]:size-11 [&>[data-slot=dialog-close]]:rounded-full"
      >
        <DialogTitle
          className={cn(panelTitle, 'pr-10 leading-tight text-pretty [overflow-wrap:anywhere]')}
        >
          Show {name}’s number
        </DialogTitle>
        <DialogDescription className="mt-1.5 text-[15px]">
          Solve this first. It keeps bots from collecting numbers.
        </DialogDescription>
        <CheckForm onPass={onPass} />
      </DialogContent>
    </Dialog>
  );
}

function CheckForm({ onPass }: { onPass: () => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState(newQuestion);
  const [answer, setAnswer] = useState('');
  const [misses, setMisses] = useState(0);
  const [error, setError] = useState('');

  const ask = (message = '') => {
    setQuestion(newQuestion());
    setMisses(0);
    setAnswer('');
    setError(message);
    input.current?.focus();
  };

  return (
    <form
      className="mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!answer.trim()) return;
        if (answer.trim() === String(question.answer)) return onPass();
        if (misses + 1 === TRIES) return ask('Not quite. Here is a new one.');
        setMisses(misses + 1);
        setAnswer('');
        setError('Not quite. Try again.');
      }}
    >
      <Field
        label={
          <span className="text-[32px] leading-none tracking-[-0.04em] tabular-nums">
            {question.text} =
          </span>
        }
        htmlFor={id}
      >
        <div className="flex gap-2.5 pt-2">
          <Input
            ref={input}
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            placeholder="Your answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            aria-invalid={error !== ''}
            aria-describedby={`${id}-error`}
            className={control}
          />
          <ToolButton
            tone="soft"
            square
            onClick={() => ask()}
            aria-label="Ask a different question"
            title="Different question"
            className="dark:bg-muted"
          >
            <RefreshCw aria-hidden="true" />
          </ToolButton>
        </div>
      </Field>
      <p id={`${id}-error`} role="status" className="mt-1.5 min-h-5 text-sm text-destructive">
        {error}
      </p>
      <ToolButton type="submit" className="mt-4 w-full">
        Show number
      </ToolButton>
    </form>
  );
}
