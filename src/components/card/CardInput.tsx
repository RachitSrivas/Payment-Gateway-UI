import { AlertCircle, CreditCard } from 'lucide-react';
import type { CardType } from '../../types/payment';
import { CardNetworkBadge } from '../common/CardNetworkBadge';

interface CardInputProps {
  id: string;
  value: string;
  cardType: CardType;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function CardInput({
  id,
  value,
  cardType,
  error,
  disabled = false,
  onChange,
  onBlur,
}: CardInputProps) {
  const errorId = `${id}-error`;
  const hasError = Boolean(error);
  const rightPaddingClass =
    cardType === 'unknown'
      ? 'pr-3.5'
      : cardType === 'mastercard'
        ? 'pr-28'
        : 'pr-20';

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700"
        >
          Card Number
        </label>
        <span className="text-xs text-slate-400">Visa, Mastercard, Amex</span>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
          <CreditCard className="h-4 w-4" aria-hidden="true" />
        </div>

        <input
          id={id}
          name="cardNumber"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={value}
          disabled={disabled}
          maxLength={19}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className={`block w-full rounded-xl border bg-white py-2.5 pl-10 font-mono text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${rightPaddingClass} ${
            hasError
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-300 hover:border-slate-400 focus:border-indigo-600 focus:ring-indigo-600/15'
          }`}
        />

        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          <CardNetworkBadge cardType={cardType} variant="input" />
        </div>
      </div>

      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
