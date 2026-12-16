import { Check, Copy, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Transaction } from '../../types/payment';
import { getCardNetworkLabel } from '../../utils/cardUtils';
import { formatCurrency, formatTimestamp } from '../../utils/formatters';
import { CardNetworkBadge } from '../common/CardNetworkBadge';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionDetailsProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export function TransactionDetails({
  transaction,
  onClose,
}: TransactionDetailsProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!transaction) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [transaction, onClose]);

  if (!transaction) {
    return null;
  }

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(transaction.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      return;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-details-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <h3
              id="transaction-details-title"
              className="text-base font-bold text-slate-900"
            >
              Transaction Details
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Audit metadata &amp; settlement status
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/75 p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Amount</p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
                {formatCurrency(transaction.amount, transaction.currency)}
              </p>
            </div>
            <StatusBadge status={transaction.status} size="md" />
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Transaction ID</dt>
              <dd className="flex min-w-0 items-center gap-2">
                <span className="truncate font-mono text-xs font-medium text-slate-900">
                  {transaction.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  aria-label="Copy transaction ID"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Currency</dt>
              <dd className="font-medium text-slate-900">
                {transaction.currency}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Cardholder</dt>
              <dd className="font-medium text-slate-900">
                {transaction.cardholderName}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Payment Method</dt>
              <dd className="flex items-center gap-2">
                <CardNetworkBadge cardType={transaction.cardType} />
                <span className="font-mono text-xs text-slate-700">
                  {transaction.maskedCardNumber}
                </span>
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Network</dt>
              <dd className="font-medium text-slate-900">
                {getCardNetworkLabel(transaction.cardType)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Attempts</dt>
              <dd className="font-medium text-slate-900">
                {transaction.attempts} of {transaction.maxAttempts}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Created At</dt>
              <dd className="text-xs text-slate-700">
                {formatTimestamp(transaction.timestamp)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Last Updated</dt>
              <dd className="text-xs text-slate-700">
                {formatTimestamp(transaction.updatedAt)}
              </dd>
            </div>

            {transaction.authorizationCode && (
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2.5">
                <dt className="text-slate-500">Authorization Code</dt>
                <dd className="font-mono text-xs font-semibold text-emerald-700">
                  {transaction.authorizationCode}
                </dd>
              </div>
            )}
          </dl>

          {transaction.failureReason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <span className="font-semibold">Failure Reason: </span>
              {transaction.failureReason}
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
