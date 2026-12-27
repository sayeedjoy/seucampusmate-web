import { control, Field } from '@/components/tools/kit';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export function TextField({
  id,
  label,
  className,
  ...props
}: { id: string; label: string } & React.ComponentProps<'input'>) {
  return (
    <Field label={label} htmlFor={id} className={className}>
      <Input id={id} className={control} {...props} />
    </Field>
  );
}

export function TextAreaField({
  id,
  label,
  ...props
}: { id: string; label: string } & React.ComponentProps<'textarea'>) {
  return (
    <Field label={label} htmlFor={id}>
      <Textarea id={id} className={cn(control, 'h-auto min-h-28 py-2.5 leading-normal')} {...props} />
    </Field>
  );
}
