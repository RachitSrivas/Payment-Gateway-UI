import { describe, expect, it } from 'vitest';
import {
  detectCardType,
  formatCardNumber,
  getCvvLength,
  isValidLuhn,
  maskCardNumber,
} from '../utils/cardUtils';
import {
  isPaymentFormValid,
  validateAmount,
  validateCardNumber,
  validateCvv,
  validateExpiryDate,
} from '../utils/validation';

describe('cardUtils', () => {
  it('detects Visa, Mastercard, and American Express prefixes', () => {
    expect(detectCardType('4111 1111 1111 1111')).toBe('visa');
    expect(detectCardType('5500 0000 0000 0004')).toBe('mastercard');
    expect(detectCardType('2221 0000 0000 0009')).toBe('mastercard');
    expect(detectCardType('3782 8224 6310 005')).toBe('amex');
    expect(detectCardType('6011 0000 0000 0000')).toBe('unknown');
  });

  it('formats card numbers in groups of four digits', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    expect(formatCardNumber('378282246310005')).toBe('3782 8224 6310 005');
  });

  it('validates card numbers with Luhn algorithm', () => {
    expect(isValidLuhn('4111111111111111')).toBe(true);
    expect(isValidLuhn('5500000000000004')).toBe(true);
    expect(isValidLuhn('378282246310005')).toBe(true);
    expect(isValidLuhn('4111111111111112')).toBe(false);
  });

  it('returns expected CVV length and masked card format', () => {
    expect(getCvvLength('visa')).toBe(3);
    expect(getCvvLength('mastercard')).toBe(3);
    expect(getCvvLength('amex')).toBe(4);
    expect(maskCardNumber('4111 1111 1111 4242')).toBe('•••• •••• •••• 4242');
  });
});

describe('validation utilities', () => {
  const referenceDate = new Date('2026-12-16T12:00:00Z');

  it('validates card numbers, CVVs, expiry dates, and amounts', () => {
    expect(validateCardNumber('4111 1111 1111 1111')).toBeUndefined();
    expect(validateCardNumber('4111 1111 1111 1112')).toBeTruthy();
    expect(validateCvv('123', 'visa')).toBeUndefined();
    expect(validateCvv('1234', 'visa')).toBeTruthy();
    expect(validateCvv('1234', 'amex')).toBeUndefined();
    expect(validateCvv('123', 'amex')).toBeTruthy();
    expect(validateExpiryDate('12/26', referenceDate)).toBeUndefined();
    expect(validateExpiryDate('11/26', referenceDate)).toBeTruthy();
    expect(validateExpiryDate('01/27', referenceDate)).toBeUndefined();
    expect(validateAmount('1500.50')).toBeUndefined();
    expect(validateAmount('0')).toBeTruthy();
    expect(validateAmount('-10')).toBeTruthy();
  });

  it('checks complete payment form validity', () => {
    expect(
      isPaymentFormValid(
        {
          cardholderName: 'Ananya Sharma',
          cardNumber: '3782 8224 6310 005',
          expiryDate: '08/28',
          cvv: '1234',
          amount: '250',
          currency: 'USD',
        },
        referenceDate
      )
    ).toBe(true);
  });
});
