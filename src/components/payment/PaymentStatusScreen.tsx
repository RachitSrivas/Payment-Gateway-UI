import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Currency, PaymentResult, PaymentStatus } from '../../types/payment';
import { formatCurrency, formatTimestamp } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface PaymentStatusScreenProps {
  status: Exclude<PaymentStatus, 'Idle'>;
  transactionId: string;
  attempt: number;
  maxAttempts: number;
  amount: number;
  currency: Currency;
  result: PaymentResult | null;
  onRetry: () => void;
  onReset: () => void;
}

export function PaymentStatusScreen({
  status,
  transactionId,
  attempt,
  maxAttempts,
  amount,
  currency,
  result,
  onRetry,
  onReset,
}: PaymentStatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
  }, [status, attempt]);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(transactionId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      return;
    }
  };

  const canRetry =
    (status === 'Failed' || status === 'Timeout') && attempt < maxAttempts;
  const maxAttemptsReached =
    (status === 'Failed' || status === 'Timeout') && attempt >= maxAttempts;

  return (
    <div
      className="space-y-6"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <StatusBadge status={status} size="md" />
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
          Attempt {attempt} of {maxAttempts}
        </span>
      </div>

      {status === 'Processing' && (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
            <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-5 text-xl font-bold tracking-tight text-slate-900 focus:outline-none"
          >
            Processing Payment
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Communicating securely with the payment gateway to authorize{' '}
            <span className="font-semibold text-slate-900">
              {formatCurrency(amount, currency)}
            </span>
            . Please do not close or refresh this window.
          </p>
        </div>
      )}

      {status === 'Success' && (
        <div className="py-2 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-5 text-xl font-bold tracking-tight text-slate-900 focus:outline-none"
          >
            {result?.message ?? 'Payment Approved'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Your payment of{' '}
            <span className="font-semibold text-slate-900">
              {formatCurrency(amount, currency)}
            </span>{' '}
            has been authorized and recorded in your transaction history.
          </p>
        </div>
      )}

      {status === 'Failed' && (
        <div className="py-2 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600">
            <XCircle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-5 text-xl font-bold tracking-tight text-slate-900 focus:outline-none"
          >
            {result?.message ?? 'Payment Declined'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm font-medium text-rose-700">
            {result?.reason ?? 'The transaction could not be completed.'}
          </p>
        </div>
      )}

      {status === 'Timeout' && (
        <div className="py-2 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600">
            <Clock className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-5 text-xl font-bold tracking-tight text-slate-900 focus:outline-none"
          >
            {result?.message ?? 'Gateway Request Timed Out'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-amber-800">
            {result?.reason ??
              'The gateway did not respond within 6 seconds and the request was cancelled.'}
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-4 text-sm">
        <dl className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Transaction ID</dt>
            <dd className="flex min-w-0 items-center gap-2">
              <span className="truncate font-mono text-xs font-medium text-slate-900">
                {transactionId}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                aria-label="Copy transaction ID"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Amount</dt>
            <dd className="font-semibold text-slate-900">
              {formatCurrency(amount, currency)} ({currency})
            </dd>
          </div>

          {result?.authorizationCode && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Authorization Code</dt>
              <dd className="font-mono text-xs font-semibold text-emerald-700">
                {result.authorizationCode}
              </dd>
            </div>
          )}

          {result?.timestamp && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Processed At</dt>
              <dd className="text-xs text-slate-700">
                {formatTimestamp(result.timestamp)}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {maxAttemptsReached && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Maximum retry attempts reached</p>
            <p className="mt-0.5 text-xs text-rose-700">
              All {maxAttempts} attempts for this transaction have failed. Retries
              are now disabled for idempotency safety. Please start a new
              payment.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        {status === 'Processing' && (
          <button
            type="button"
            disabled
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-500 cursor-not-allowed"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Awaiting Gateway Response...</span>
          </button>
        )}

        {(status === 'Failed' || status === 'Timeout') && (
          <button
            type="button"
            disabled={!canRetry}
            onClick={onRetry}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>
              {canRetry
                ? `Retry Payment (Attempt ${attempt + 1} of ${maxAttempts})`
                : 'Retry Disabled (3 of 3 Used)'}
            </span>
          </button>
        )}

        {status !== 'Processing' && (
          <button
            type="button"
            onClick={onReset}
            className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:outline-none ${
              status === 'Success'
                ? 'w-full bg-slate-900 text-white shadow-sm hover:bg-slate-800'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>
              {status === 'Success'
                ? 'Make Another Payment'
                : 'Start New Payment'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
