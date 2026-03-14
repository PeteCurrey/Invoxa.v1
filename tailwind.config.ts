import type { InvoiceStatus } from '@/lib/types';
import { clsx } from 'clsx';
import { Loader2, Eye, CheckCircle, Send, AlertCircle } from 'lucide-react';

const STATUS_CONFIG: Record<
  InvoiceStatus,
  { label: string; className: string; Icon: React.ElementType }
> = {
  processing:      { label: 'Processing',     className: 'badge-processing', Icon: Loader2 },
  pending_review:  { label: 'Pending Review', className: 'badge-pending',    Icon: Eye },
  approved:        { label: 'Approved',       className: 'badge-approved',   Icon: CheckCircle },
  posted_to_xero:  { label: 'In Xero',        className: 'badge-posted',     Icon: Send },
  error:           { label: 'Error',          className: 'badge-error',      Icon: AlertCircle },
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  const { label, className, Icon } = STATUS_CONFIG[status];
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-mono font-500 uppercase tracking-wider',
        className
      )}
    >
      <Icon
        size={10}
        className={status === 'processing' ? 'animate-spin' : ''}
      />
      {label}
    </span>
  );
}
