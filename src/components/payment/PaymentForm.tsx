import { AlertCircle, Calendar, Lock, User } from 'lucide-react';
import type { FormEvent } from 'react';
import type {
  CardType,
  Currency,
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormValues,
} from '../../types/payment';
import { getCvvLength } from '../../utils/cardUtils';
import { formatCurrency } from '../../utils/formatters';
import { CardInput } from '../card/CardInput';
import { CurrencySelector } from './CurrencySelector';

interface PaymentFormProps {
  values: PaymentFormValues;
  errors: PaymentFormErrors;
  cardType: CardType;
  isValid: boolean;
  isProcessing: boolean;
  onFieldChange: (field: PaymentFormField, value: string) => void;
  onFieldBlur: (field: PaymentFormField) => void;
  onCurrencyChange: (currency: Currency) => void;
  onSubmit: () => void;
}

export function PaymentForm({
  values,
  errors,
  cardType,
  isValid,
  isProcessing,
  onFieldChange,
  onFieldBlur,
  onCurrencyChange,
  onSubmit,
}: PaymentFormProps) {
  const cvvLength = getCvvLength(cardType);
  const parsedAmount = Number(values.amount);
  const showFormattedAmount =
    Number.isFinite(parsedAmount) && parsedAmount > 0 && !errors.amount;

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid || isProcessing) {
      return;
    }
    onSubmit();
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Payment Details
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Enter your card information and transaction amount below.
        </p>
      </div>

      <div>
        <label
          htmlFor="cardholder-name"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Cardholder Name
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <User className="h-4 w-4" aria-hidden="true" />
          </div>
          <input
            id="cardholder-name"
            name="cardholderName"
            type="text"
            autoComplete="cc-name"
            placeholder="Ananya Sharma"
            value={values.cardholderName}
            disabled={isProcessing}
            onChange={(event) =>
              onFieldChange('cardholderName', event.target.value)
            }
            onBlur={() => onFieldBlur('cardholderName')}
            aria-invalid={Boolean(errors.cardholderName)}
            aria-describedby={
              errors.cardholderName ? 'cardholder-name-error' : undefined
            }
            className={`block w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
              errors.cardholderName
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 hover:border-slate-400 focus:border-indigo-600 focus:ring-indigo-600/15'
            }`}
          />
        </div>
        {errors.cardholderName && (
          <p
            id="cardholder-name-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.cardholderName}</span>
          </p>
        )}
      </div>

      <CardInput
        id="card-number"
        value={values.cardNumber}
        cardType={cardType}
        error={errors.cardNumber}
        disabled={isProcessing}
        onChange={(val) => onFieldChange('cardNumber', val)}
        onBlur={() => onFieldBlur('cardNumber')}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="expiry-date"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Expiry Date
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              id="expiry-date"
              name="expiryDate"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              maxLength={5}
              value={values.expiryDate}
              disabled={isProcessing}
              onChange={(event) =>
                onFieldChange('expiryDate', event.target.value)
              }
              onBlur={() => onFieldBlur('expiryDate')}
              aria-invalid={Boolean(errors.expiryDate)}
              aria-describedby={
                errors.expiryDate ? 'expiry-date-error' : undefined
              }
              className={`block w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 font-mono text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
                errors.expiryDate
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 hover:border-slate-400 focus:border-indigo-600 focus:ring-indigo-600/15'
              }`}
            />
          </div>
          {errors.expiryDate && (
            <p
              id="expiry-date-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{errors.expiryDate}</span>
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="cvv-code"
              className="block text-sm font-medium text-slate-700"
            >
              CVV
            </label>
            <span className="text-xs text-slate-400">
              {cvvLength} digits
            </span>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              id="cvv-code"
              name="cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={cvvLength === 4 ? '1234' : '123'}
              maxLength={cvvLength}
              value={values.cvv}
              disabled={isProcessing}
              onChange={(event) => onFieldChange('cvv', event.target.value)}
              onBlur={() => onFieldBlur('cvv')}
              aria-invalid={Boolean(errors.cvv)}
              aria-describedby={errors.cvv ? 'cvv-code-error' : undefined}
              className={`block w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 font-mono text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
                errors.cvv
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 hover:border-slate-400 focus:border-indigo-600 focus:ring-indigo-600/15'
              }`}
            />
          </div>
          {errors.cvv && (
            <p
              id="cvv-code-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{errors.cvv}</span>
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="payment-amount"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Amount
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-medium text-slate-500"
              aria-hidden="true"
            >
              {values.currency === 'INR' ? '₹' : '$'}
            </span>
            <input
              id="payment-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              placeholder="1500.00"
              value={values.amount}
              disabled={isProcessing}
              onChange={(event) => onFieldChange('amount', event.target.value)}
              onBlur={() => onFieldBlur('amount')}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={
                errors.amount ? 'payment-amount-error' : undefined
              }
              className={`block w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-8 font-mono text-sm leading-5 text-slate-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
                errors.amount
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 hover:border-slate-400 focus:border-indigo-600 focus:ring-indigo-600/15'
              }`}
            />
          </div>
          {errors.amount && (
            <p
              id="payment-amount-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{errors.amount}</span>
            </p>
          )}
        </div>

        <div>
          <CurrencySelector
            id="currency-selector"
            value={values.currency}
            disabled={isProcessing}
            onChange={onCurrencyChange}
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={!isValid || isProcessing}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>
            {isProcessing
              ? 'Processing Payment...'
              : showFormattedAmount
                ? `Pay ${formatCurrency(parsedAmount, values.currency)}`
                : 'Pay Now'}
          </span>
        </button>
      </div>
    </form>
  );
}
