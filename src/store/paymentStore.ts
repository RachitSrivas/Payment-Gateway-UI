import { create } from 'zustand';
import { GatewayRequestError, processMockPayment } from '../services/mockGateway';
import type {
  Currency,
  PaymentPayload,
  PaymentResult,
  PaymentStatus,
  Transaction,
} from '../types/payment';
import { detectCardType, maskCardNumber } from '../utils/cardUtils';
import { loadTransactions, saveTransactions } from '../utils/storage';

const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 6000;

export interface SubmitPaymentInput {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: number;
  currency: Currency;
}

interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  currentPayload: PaymentPayload | null;
  attempt: number;
  maxAttempts: number;
  result: PaymentResult | null;
  transactions: Transaction[];
  selectedTransactionId: string | null;
  submitPayment: (input: SubmitPaymentInput) => Promise<void>;
  retryPayment: () => Promise<void>;
  resetPayment: () => void;
  selectTransaction: (id: string | null) => void;
  clearHistory: () => void;
  cancelActiveRequest: () => void;
}

let activeController: AbortController | null = null;
let activeTimeoutId: number | null = null;

function clearActiveRequestTracking(): void {
  if (activeTimeoutId !== null) {
    window.clearTimeout(activeTimeoutId);
    activeTimeoutId = null;
  }
  activeController = null;
}

function isAbortError(error: unknown): boolean {
  if (error instanceof GatewayRequestError && error.code === 'ABORTED') {
    return true;
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return true;
  }
  return false;
}

function updateTransactionRecord(
  transactions: Transaction[],
  transactionId: string,
  updates: Partial<Transaction>
): Transaction[] {
  const next = transactions.map((tx) =>
    tx.id === transactionId ? { ...tx, ...updates } : tx
  );
  saveTransactions(next);
  return next;
}

export const usePaymentStore = create<PaymentState>((set, get) => {
  const executeGatewayRequest = async (payload: PaymentPayload) => {
    clearActiveRequestTracking();

    const controller = new AbortController();
    activeController = controller;

    activeTimeoutId = window.setTimeout(() => {
      controller.abort('timeout');
    }, REQUEST_TIMEOUT_MS);

    try {
      const response = await processMockPayment(payload, controller.signal);
      clearActiveRequestTracking();

      if (get().currentTransactionId !== payload.transactionId) {
        return;
      }

      const now = response.processedAt;

      if (response.status === 'success') {
        const result: PaymentResult = {
          status: 'Success',
          transactionId: payload.transactionId,
          message: 'Payment Approved',
          authorizationCode: response.authorizationCode,
          attempt: payload.attempt,
          maxAttempts: MAX_ATTEMPTS,
          timestamp: now,
        };

        set((state) => ({
          status: 'Success',
          result,
          currentPayload: null,
          transactions: updateTransactionRecord(
            state.transactions,
            payload.transactionId,
            {
              status: 'Success',
              updatedAt: now,
              attempts: payload.attempt,
              authorizationCode: response.authorizationCode,
              failureReason: undefined,
            }
          ),
        }));
        return;
      }

      const failureReason =
        response.reason ?? 'The payment could not be authorized.';

      const result: PaymentResult = {
        status: 'Failed',
        transactionId: payload.transactionId,
        message: 'Payment Declined',
        reason: failureReason,
        attempt: payload.attempt,
        maxAttempts: MAX_ATTEMPTS,
        timestamp: now,
      };

      set((state) => ({
        status: 'Failed',
        result,
        transactions: updateTransactionRecord(
          state.transactions,
          payload.transactionId,
          {
            status: 'Failed',
            updatedAt: now,
            attempts: payload.attempt,
            failureReason,
          }
        ),
      }));
    } catch (error: unknown) {
      clearActiveRequestTracking();

      const didManualCancel = controller.signal.reason === 'manual';
      const didTimeout = controller.signal.reason === 'timeout';

      if (didManualCancel || get().currentTransactionId !== payload.transactionId) {
        return;
      }

      const now = new Date().toISOString();

      if (didTimeout || isAbortError(error)) {
        const timeoutReason =
          'The payment gateway did not respond within 6 seconds.';
        const result: PaymentResult = {
          status: 'Timeout',
          transactionId: payload.transactionId,
          message: 'Gateway Request Timed Out',
          reason: timeoutReason,
          attempt: payload.attempt,
          maxAttempts: MAX_ATTEMPTS,
          timestamp: now,
        };

        set((state) => ({
          status: 'Timeout',
          result,
          transactions: updateTransactionRecord(
            state.transactions,
            payload.transactionId,
            {
              status: 'Timeout',
              updatedAt: now,
              attempts: payload.attempt,
              failureReason: timeoutReason,
            }
          ),
        }));
        return;
      }

      const networkReason =
        'Unable to connect to the payment network. Please check your connection and try again.';
      const result: PaymentResult = {
        status: 'Failed',
        transactionId: payload.transactionId,
        message: 'Network Connection Error',
        reason: networkReason,
        attempt: payload.attempt,
        maxAttempts: MAX_ATTEMPTS,
        timestamp: now,
      };

      set((state) => ({
        status: 'Failed',
        result,
        transactions: updateTransactionRecord(
          state.transactions,
          payload.transactionId,
          {
            status: 'Failed',
            updatedAt: now,
            attempts: payload.attempt,
            failureReason: networkReason,
          }
        ),
      }));
    }
  };

  return {
    status: 'Idle',
    currentTransactionId: null,
    currentPayload: null,
    attempt: 0,
    maxAttempts: MAX_ATTEMPTS,
    result: null,
    transactions: loadTransactions(),
    selectedTransactionId: null,

    submitPayment: async (input) => {
      if (get().status === 'Processing') {
        return;
      }

      const transactionId = crypto.randomUUID();
      const now = new Date().toISOString();
      const payload: PaymentPayload = {
        ...input,
        transactionId,
        attempt: 1,
      };

      const newTransaction: Transaction = {
        id: transactionId,
        amount: input.amount,
        currency: input.currency,
        status: 'Processing',
        timestamp: now,
        updatedAt: now,
        attempts: 1,
        maxAttempts: MAX_ATTEMPTS,
        cardType: detectCardType(input.cardNumber),
        maskedCardNumber: maskCardNumber(input.cardNumber),
        cardholderName: input.cardholderName.trim(),
      };

      set((state) => {
        const nextTransactions = [newTransaction, ...state.transactions];
        saveTransactions(nextTransactions);
        return {
          status: 'Processing',
          currentTransactionId: transactionId,
          currentPayload: payload,
          attempt: 1,
          result: null,
          transactions: nextTransactions,
        };
      });

      await executeGatewayRequest(payload);
    },

    retryPayment: async () => {
      const { status, currentPayload, attempt, maxAttempts } = get();
      if (status === 'Processing' || !currentPayload) {
        return;
      }
      if (status !== 'Failed' && status !== 'Timeout') {
        return;
      }
      if (attempt >= maxAttempts) {
        return;
      }

      const nextAttempt = attempt + 1;
      const now = new Date().toISOString();
      const retryPayload: PaymentPayload = {
        ...currentPayload,
        attempt: nextAttempt,
      };

      set((state) => ({
        status: 'Processing',
        attempt: nextAttempt,
        currentPayload: retryPayload,
        result: null,
        transactions: updateTransactionRecord(
          state.transactions,
          retryPayload.transactionId,
          {
            status: 'Processing',
            updatedAt: now,
            attempts: nextAttempt,
            failureReason: undefined,
          }
        ),
      }));

      await executeGatewayRequest(retryPayload);
    },

    resetPayment: () => {
      if (activeController) {
        activeController.abort('manual');
      }
      clearActiveRequestTracking();
      set({
        status: 'Idle',
        currentTransactionId: null,
        currentPayload: null,
        attempt: 0,
        result: null,
      });
    },

    selectTransaction: (id) => {
      set({ selectedTransactionId: id });
    },

    clearHistory: () => {
      saveTransactions([]);
      set({
        transactions: [],
        selectedTransactionId: null,
      });
    },

    cancelActiveRequest: () => {
      if (activeController) {
        activeController.abort('manual');
      }
      clearActiveRequestTracking();
    },
  };
});
