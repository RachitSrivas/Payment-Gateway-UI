import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import type { PaymentStatus } from '../../types/payment';

interface StatusBadgeProps {
  status: Exclude<PaymentStatus, 'Idle'>;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  Exclude<PaymentStatus, 'Idle'>,
  { bg: string; text: string; border: string; label: string }
> = {
  Processing: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    label: 'Processing',
  },
  Success: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    label: 'Success',
  },
  Failed: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    label: 'Failed',
  },
  Timeout: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    label: 'Timeout',
  },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];
  const sizeClass =
    size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${style.bg} ${style.text} ${style.border} ${sizeClass}`}
    >
      {status === 'Processing' && (
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
      )}
      {status === 'Success' && (
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      )}
      {status === 'Failed' && <XCircle className="h-3 w-3" aria-hidden="true" />}
      {status === 'Timeout' && <Clock className="h-3 w-3" aria-hidden="true" />}
      {style.label}
    </span>
  );
}
