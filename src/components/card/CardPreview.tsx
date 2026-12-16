import { Wifi } from 'lucide-react';
import type { CardType, Currency } from '../../types/payment';
import { getCardNetworkLabel, stripNonDigits } from '../../utils/cardUtils';
import { formatCurrency } from '../../utils/formatters';
import { CardNetworkBadge } from '../common/CardNetworkBadge';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cardType: CardType;
  amount: string;
  currency: Currency;
}

const CARD_THEMES: Record<CardType, string> = {
  visa: 'from-slate-900 via-indigo-950 to-slate-900',
  mastercard: 'from-zinc-900 via-slate-900 to-stone-900',
  amex: 'from-slate-900 via-cyan-950 to-slate-900',
  unknown: 'from-slate-800 via-slate-900 to-slate-950',
};

function buildDisplayCardNumber(raw: string, cardType: CardType): string {
  const digits = stripNonDigits(raw);
  const totalDigits = cardType === 'amex' ? 15 : 16;
  const padded = digits.padEnd(totalDigits, '•');
  const groups = padded.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '•••• •••• •••• ••••';
}

export function CardPreview({
  cardholderName,
  cardNumber,
  expiryDate,
  cardType,
  amount,
  currency,
}: CardPreviewProps) {
  const displayNumber = buildDisplayCardNumber(cardNumber, cardType);
  const displayName = cardholderName.trim()
    ? cardholderName.trim().toUpperCase()
    : 'CARDHOLDER NAME';
  const displayExpiry = expiryDate.trim() || 'MM/YY';
  const parsedAmount = Number(amount);
  const hasValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const networkLabel = getCardNetworkLabel(cardType);

  return (
    <div className="space-y-4">
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${CARD_THEMES[cardType]} p-5 text-white shadow-lg ring-1 ring-white/10 transition-all duration-300 sm:p-6`}
        aria-label={`Live ${networkLabel} card preview`}
      >
        <div
          className="pointer-events-none absolute -top-20 -right-20 h-52 w-52 rounded-full bg-indigo-500/15 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-52 w-52 rounded-full bg-emerald-400/10 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col justify-between gap-7 sm:gap-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-8 w-11 items-center justify-center rounded-md border border-amber-200/35 bg-gradient-to-br from-amber-200/80 via-amber-300/70 to-yellow-500/60 shadow-inner"
                aria-hidden="true"
              >
                <div className="h-4 w-6 rounded-xs border border-amber-900/30" />
              </div>
              <Wifi
                className="h-4 w-4 rotate-90 text-slate-300/80"
                aria-hidden="true"
              />
            </div>

            <CardNetworkBadge cardType={cardType} variant="card" />
          </div>

          <div>
            <p className="text-[10px] font-medium tracking-widest text-slate-400 uppercase">
              Card Number
            </p>
            <p className="mt-1 font-mono text-lg font-medium tracking-[0.14em] text-white sm:text-xl">
              {displayNumber}
            </p>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium tracking-widest text-slate-400 uppercase">
                Cardholder
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold tracking-wide text-slate-100">
                {displayName}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[10px] font-medium tracking-widest text-slate-400 uppercase">
                Expires
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold tracking-wider text-slate-100">
                {displayExpiry}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Order Total</p>
            <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              {hasValidAmount
                ? formatCurrency(parsedAmount, currency)
                : formatCurrency(0, currency)}
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
              {currency}
            </span>
            <p className="mt-1 text-[11px] text-slate-500">
              Idempotent checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
