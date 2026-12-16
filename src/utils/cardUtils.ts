import type { CardType } from '../types/payment';

export function stripNonDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectCardType(cardNumber: string): CardType {
  const digits = stripNonDigits(cardNumber);

  if (!digits) {
    return 'unknown';
  }

  if (/^4/.test(digits)) {
    return 'visa';
  }

  if (/^3[47]/.test(digits)) {
    return 'amex';
  }

  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'mastercard';
  }

  return 'unknown';
}

export function getCardMaxLength(cardType: CardType): number {
  return cardType === 'amex' ? 15 : 16;
}

export function getCvvLength(cardType: CardType): number {
  return cardType === 'amex' ? 4 : 3;
}

export function formatCardNumber(value: string): string {
  const digits = stripNonDigits(value);
  const cardType = detectCardType(digits);
  const maxLength = getCardMaxLength(cardType);
  const clamped = digits.slice(0, maxLength);
  const groups = clamped.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

export function isValidLuhn(cardNumber: string): boolean {
  const digits = stripNonDigits(cardNumber);
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function maskCardNumber(cardNumber: string): string {
  const digits = stripNonDigits(cardNumber);
  const lastFour = digits.slice(-4).padStart(4, '•');
  return `•••• •••• •••• ${lastFour}`;
}

export function getCardNetworkLabel(cardType: CardType): string {
  switch (cardType) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'American Express';
    default:
      return 'Card';
  }
}
