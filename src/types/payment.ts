export type Currency = 'INR' | 'USD';

export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type PaymentStatus = 'Idle' | 'Processing' | 'Success' | 'Failed' | 'Timeout';

export type TerminalPaymentStatus = Exclude<PaymentStatus, 'Idle' | 'Processing'>;

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

export interface GatewayResponse {
  status: 'success' | 'failed';
  transactionId: string;
  processedAt: string;
  reason?: string;
  authorizationCode?: string;
}

export interface PaymentResult {
  status: TerminalPaymentStatus;
  transactionId: string;
  message: string;
  reason?: string;
  authorizationCode?: string;
  attempt: number;
  maxAttempts: number;
  timestamp: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'Idle'>;
  timestamp: string;
  updatedAt: string;
  attempts: number;
  maxAttempts: number;
  cardType: CardType;
  maskedCardNumber: string;
  cardholderName: string;
  failureReason?: string;
  authorizationCode?: string;
}

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type PaymentFormField = keyof Omit<PaymentFormValues, 'currency'>;

export type PaymentFormErrors = Partial<Record<PaymentFormField, string>>;

export type PaymentFormTouched = Record<PaymentFormField, boolean>;
