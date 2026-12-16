import type {
  CardType,
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormValues,
} from '../types/payment';
import {
  detectCardType,
  getCvvLength,
  isValidLuhn,
  stripNonDigits,
} from './cardUtils';

export function validateCardholderName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Cardholder name is required.';
  }
  if (trimmed.length < 2) {
    return 'Enter at least 2 characters for the cardholder name.';
  }
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return 'Name can only contain letters, spaces, hyphens, apostrophes, or periods.';
  }
  return undefined;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = stripNonDigits(value);
  if (!digits) {
    return 'Card number is required.';
  }

  const cardType = detectCardType(digits);

  if (cardType === 'unknown' && digits.length >= 2) {
    return 'Only Visa, Mastercard, and American Express cards are supported.';
  }

  const validLength =
    cardType === 'amex'
      ? digits.length === 15
      : cardType === 'visa'
        ? digits.length === 13 || digits.length === 16
        : digits.length === 16;

  if (!validLength) {
    const expected = cardType === 'amex' ? '15' : '16';
    return `Enter a complete ${expected}-digit card number.`;
  }

  if (cardType === 'unknown') {
    return 'Only Visa, Mastercard, and American Express cards are supported.';
  }

  if (!isValidLuhn(digits)) {
    return 'Card number is invalid. Please verify the digits.';
  }

  return undefined;
}

export function validateExpiryDate(
  value: string,
  referenceDate: Date = new Date()
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Expiry date is required.';
  }

  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(trimmed);
  if (!match) {
    return 'Use MM/YY format with a valid month (01-12).';
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'Card has expired. Enter a future expiry date.';
  }

  return undefined;
}

export function validateCvv(value: string, cardType: CardType): string | undefined {
  const digits = stripNonDigits(value);
  const expectedLength = getCvvLength(cardType);

  if (!digits) {
    return 'Security code (CVV) is required.';
  }

  if (digits.length !== expectedLength) {
    return cardType === 'amex'
      ? 'American Express requires a 4-digit security code.'
      : 'CVV must be 3 digits.';
  }

  return undefined;
}

export function validateAmount(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Payment amount is required.';
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 'Amount must be greater than zero.';
  }

  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return 'Enter a valid amount with up to 2 decimal places.';
  }

  return undefined;
}

export function validateField(
  field: PaymentFormField,
  values: PaymentFormValues,
  referenceDate?: Date
): string | undefined {
  const cardType = detectCardType(values.cardNumber);

  switch (field) {
    case 'cardholderName':
      return validateCardholderName(values.cardholderName);
    case 'cardNumber':
      return validateCardNumber(values.cardNumber);
    case 'expiryDate':
      return validateExpiryDate(values.expiryDate, referenceDate);
    case 'cvv':
      return validateCvv(values.cvv, cardType);
    case 'amount':
      return validateAmount(values.amount);
  }
}

export function validatePaymentForm(
  values: PaymentFormValues,
  referenceDate?: Date
): PaymentFormErrors {
  const fields: PaymentFormField[] = [
    'cardholderName',
    'cardNumber',
    'expiryDate',
    'cvv',
    'amount',
  ];

  const errors: PaymentFormErrors = {};

  for (const field of fields) {
    const error = validateField(field, values, referenceDate);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

export function isPaymentFormValid(
  values: PaymentFormValues,
  referenceDate?: Date
): boolean {
  const errors = validatePaymentForm(values, referenceDate);
  return Object.keys(errors).length === 0;
}
