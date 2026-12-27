import { FileText, ImageIcon, Loader2, type LucideIcon } from 'lucide-react';
import { PremiumBadge } from '@/components/premium/PremiumBadge';
import { ToolButton } from '@/components/tools/kit';

export type ExportFormat = 'pdf' | 'png';

export function RoutineDownload({
  exporting,
  onExport,
  pdfIsPremium,
  className,
}: {
  exporting: ExportFormat | null;
  onExport: (format: ExportFormat) => void;
  pdfIsPremium: boolean;
  className?: string;
}) {
  const icon = (format: ExportFormat, Icon: LucideIcon) =>
    exporting === format ? (
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
    ) : (
      <Icon className="size-4" aria-hidden="true" />
    );
  return (
    <section aria-label="Save your routine" className={className}>
      <div className="flex flex-wrap gap-2.5">
        <ToolButton
          tone="soft"
          disabled={exporting !== null}
          aria-busy={exporting === 'png'}
          onClick={() => onExport('png')}
          className="flex-1"
        >
          {icon('png', ImageIcon)}
          Download PNG
        </ToolButton>
        <ToolButton
          tone="soft"
          disabled={exporting !== null}
          aria-busy={exporting === 'pdf'}
          onClick={() => onExport('pdf')}
          className="flex-1"
        >
          {icon('pdf', FileText)}
          Download PDF
          {pdfIsPremium && <PremiumBadge />}
        </ToolButton>
      </div>
    </section>
  );
}
