import type { CardType } from '../../types/payment';
import { getCardNetworkLabel } from '../../utils/cardUtils';

interface CardNetworkBadgeProps {
  cardType: CardType;
  variant?: 'input' | 'card';
}

export function CardNetworkBadge({
  cardType,
  variant = 'input',
}: CardNetworkBadgeProps) {
  const label = getCardNetworkLabel(cardType);

  if (cardType === 'visa') {
    return (
      <span
        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold tracking-wider uppercase ${
          variant === 'card'
            ? 'bg-white/15 text-white backdrop-blur-xs border border-white/20'
            : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
        }`}
        aria-label={`Detected card network: ${label}`}
      >
        VISA
      </span>
    );
  }

  if (cardType === 'mastercard') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold ${
          variant === 'card'
            ? 'bg-white/15 text-white backdrop-blur-xs border border-white/20'
            : 'bg-slate-100 text-slate-800 border border-slate-200'
        }`}
        aria-label={`Detected card network: ${label}`}
      >
        <span className="flex items-center" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-rose-500 opacity-90" />
          <span className="-ml-1.5 h-3 w-3 rounded-full bg-amber-400 opacity-90" />
        </span>
        <span>Mastercard</span>
      </span>
    );
  }

  if (cardType === 'amex') {
    return (
      <span
        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold tracking-wide uppercase ${
          variant === 'card'
            ? 'bg-cyan-400/20 text-cyan-100 backdrop-blur-xs border border-cyan-300/30'
            : 'bg-cyan-50 text-cyan-800 border border-cyan-200'
        }`}
        aria-label={`Detected card network: ${label}`}
      >
        AMEX
      </span>
    );
  }

  if (variant === 'card') {
    return (
      <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-300">
        CARD
      </span>
    );
  }

  return null;
}
