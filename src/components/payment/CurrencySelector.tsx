import { ChevronDown } from 'lucide-react';
import type { Currency } from '../../types/payment';

interface CurrencySelectorProps {
  id: string;
  value: Currency;
  disabled?: boolean;
  onChange: (currency: Currency) => void;
}

const CURRENCY_OPTIONS: ReadonlyArray<{ value: Currency; label: string }> = [
  { value: 'INR', label: 'INR (₹)' },
  { value: 'USD', label: 'USD ($)' },
];

export function CurrencySelector({
  id,
  value,
  disabled = false,
  onChange,
}: CurrencySelectorProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        Currency
      </label>
      <div className="relative">
        <select
          id={id}
          name="currency"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value as Currency)}
          className="currency-select h-[42px] w-full appearance-none rounded-xl border border-slate-300 bg-white py-2 pr-9 pl-3.5 text-sm leading-5 font-medium text-slate-900 transition-colors hover:border-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
        >
          {CURRENCY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500">
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
