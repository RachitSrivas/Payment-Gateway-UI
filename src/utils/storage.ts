import type { CardType, Currency, PaymentStatus, Transaction } from '../types/payment';

const STORAGE_KEY = 'vetrapay_transactions_v1';

const VALID_CURRENCIES = new Set<Currency>(['INR', 'USD']);
const VALID_CARD_TYPES = new Set<CardType>(['visa', 'mastercard', 'amex', 'unknown']);
const VALID_STATUSES = new Set<Exclude<PaymentStatus, 'Idle'>>([
  'Processing',
  'Success',
  'Failed',
  'Timeout',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidTransaction(value: unknown): value is Transaction {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.currency === 'string' &&
    VALID_CURRENCIES.has(value.currency as Currency) &&
    typeof value.status === 'string' &&
    VALID_STATUSES.has(value.status as Exclude<PaymentStatus, 'Idle'>) &&
    typeof value.timestamp === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.attempts === 'number' &&
    Number.isInteger(value.attempts) &&
    value.attempts >= 1 &&
    typeof value.maxAttempts === 'number' &&
    Number.isInteger(value.maxAttempts) &&
    value.maxAttempts >= 1 &&
    typeof value.cardType === 'string' &&
    VALID_CARD_TYPES.has(value.cardType as CardType) &&
    typeof value.maskedCardNumber === 'string' &&
    typeof value.cardholderName === 'string'
  );
}

export function loadTransactions(): Transaction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isValidTransaction)
      .map((tx) =>
        tx.status === 'Processing'
          ? {
              ...tx,
              status: 'Failed' as const,
              failureReason: tx.failureReason ?? 'Session interrupted before completion.',
            }
          : tx
      )
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    return;
  }
}
