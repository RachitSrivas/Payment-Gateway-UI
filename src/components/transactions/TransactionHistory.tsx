import { ChevronRight, History, ReceiptText, Trash2 } from 'lucide-react';
import type { Transaction } from '../../types/payment';
import { getCardNetworkLabel } from '../../utils/cardUtils';
import {
  formatCurrency,
  formatTimestamp,
  shortenTransactionId,
} from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionHistoryProps {
  transactions: Transaction[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClearHistory: () => void;
}

export function TransactionHistory({
  transactions,
  selectedId,
  onSelect,
  onClearHistory,
}: TransactionHistoryProps) {
  return (
    <section
      aria-labelledby="transaction-history-heading"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <History className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="transaction-history-heading"
              className="text-base font-semibold text-slate-900"
            >
              Transaction History
            </h2>
            <p className="text-xs text-slate-500">
              Persisted locally in your browser • Click any record for details
            </p>
          </div>
        </div>

        {transactions.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
            <ReceiptText className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            No transactions yet
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Completed, failed, and timed-out payment attempts will appear here
            with their idempotent transaction IDs.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100" role="list">
          {transactions.map((tx) => {
            const isSelected = tx.id === selectedId;
            return (
              <li key={tx.id}>
                <button
                  type="button"
                  onClick={() => onSelect(tx.id)}
                  aria-label={`View transaction ${tx.id}, ${formatCurrency(tx.amount, tx.currency)}, status ${tx.status}`}
                  className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/90 focus-visible:bg-indigo-50/50 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-inset focus-visible:outline-none sm:px-6 ${
                    isSelected ? 'bg-indigo-50/40' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {shortenTransactionId(tx.id)}
                      </span>
                      <StatusBadge status={tx.status} />
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Attempt {tx.attempts} of {tx.maxAttempts}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>
                        {getCardNetworkLabel(tx.cardType)} {tx.maskedCardNumber}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span>{formatTimestamp(tx.timestamp)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(tx.amount, tx.currency)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {tx.currency}
                      </p>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
