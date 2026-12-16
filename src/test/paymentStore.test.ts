import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as mockGateway from '../services/mockGateway';
import { usePaymentStore } from '../store/paymentStore';

const BASE_INPUT = {
  cardholderName: 'Ananya Sharma',
  cardNumber: '4111 1111 1111 1111',
  expiryDate: '08/28',
  cvv: '123',
  amount: 1200,
  currency: 'INR' as const,
};

describe('paymentStore lifecycle, idempotency, and retry', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePaymentStore.getState().clearHistory();
    usePaymentStore.getState().resetPayment();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('reuses same transaction ID across retries, prevents duplicates, and caps at 3 attempts', async () => {
    const gatewaySpy = vi
      .spyOn(mockGateway, 'processMockPayment')
      .mockResolvedValue({
        status: 'failed',
        transactionId: 'unused',
        processedAt: new Date().toISOString(),
        reason: 'Insufficient funds',
      });

    await usePaymentStore.getState().submitPayment(BASE_INPUT);
    const firstState = usePaymentStore.getState();

    expect(firstState.status).toBe('Failed');
    expect(firstState.attempt).toBe(1);
    expect(firstState.transactions).toHaveLength(1);
    const txId = firstState.currentTransactionId;
    expect(txId).toBeTruthy();

    await usePaymentStore.getState().retryPayment();
    const secondState = usePaymentStore.getState();
    expect(secondState.attempt).toBe(2);
    expect(secondState.currentTransactionId).toBe(txId);
    expect(secondState.transactions).toHaveLength(1);
    expect(secondState.transactions[0].attempts).toBe(2);

    await usePaymentStore.getState().retryPayment();
    const thirdState = usePaymentStore.getState();
    expect(thirdState.attempt).toBe(3);
    expect(thirdState.currentTransactionId).toBe(txId);
    expect(thirdState.transactions).toHaveLength(1);
    expect(thirdState.transactions[0].attempts).toBe(3);

    await usePaymentStore.getState().retryPayment();
    expect(gatewaySpy).toHaveBeenCalledTimes(3);
    expect(usePaymentStore.getState().attempt).toBe(3);
  });

  it('aborts request after 6 seconds and transitions to Timeout', async () => {
    vi.useFakeTimers();

    vi.spyOn(mockGateway, 'processMockPayment').mockImplementation(
      (_payload, signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            reject(new mockGateway.GatewayRequestError('Timed out', 'ABORTED'));
          });
        })
    );

    const submitPromise = usePaymentStore.getState().submitPayment(BASE_INPUT);
    expect(usePaymentStore.getState().status).toBe('Processing');

    await vi.advanceTimersByTimeAsync(6000);
    await submitPromise;

    const state = usePaymentStore.getState();
    expect(state.status).toBe('Timeout');
    expect(state.transactions[0].status).toBe('Timeout');

    vi.spyOn(mockGateway, 'processMockPayment').mockResolvedValueOnce({
      status: 'success',
      transactionId: state.currentTransactionId ?? '',
      processedAt: new Date().toISOString(),
      authorizationCode: 'AUTH-RETRY1',
    });

    await usePaymentStore.getState().retryPayment();
    const afterRetry = usePaymentStore.getState();
    expect(afterRetry.status).toBe('Success');
    expect(afterRetry.attempt).toBe(2);
    expect(afterRetry.currentTransactionId).toBe(state.currentTransactionId);
    expect(afterRetry.transactions).toHaveLength(1);
    expect(afterRetry.transactions[0].status).toBe('Success');
  });

  it('prevents concurrent double submissions while processing', async () => {
    vi.useFakeTimers();

    const gatewaySpy = vi
      .spyOn(mockGateway, 'processMockPayment')
      .mockImplementation(
        (payload) =>
          new Promise((resolve) => {
            window.setTimeout(() => {
              resolve({
                status: 'success',
                transactionId: payload.transactionId,
                processedAt: new Date().toISOString(),
                authorizationCode: 'AUTH-SINGLE',
              });
            }, 2000);
          })
      );

    const first = usePaymentStore.getState().submitPayment(BASE_INPUT);
    const second = usePaymentStore.getState().submitPayment(BASE_INPUT);

    await vi.advanceTimersByTimeAsync(2000);
    await Promise.all([first, second]);

    expect(gatewaySpy).toHaveBeenCalledTimes(1);
    expect(usePaymentStore.getState().transactions).toHaveLength(1);
  });

  it('never stores CVV or full card numbers in localStorage', async () => {
    vi.spyOn(mockGateway, 'processMockPayment').mockResolvedValue({
      status: 'success',
      transactionId: 'ok',
      processedAt: new Date().toISOString(),
      authorizationCode: 'AUTH-654321',
    });

    await usePaymentStore.getState().submitPayment({
      ...BASE_INPUT,
      cvv: '849',
    });

    const rawStorage = window.localStorage.getItem('vetrapay_transactions_v1') ?? '';
    expect(rawStorage).not.toContain('4111 1111 1111 1111');
    expect(rawStorage).not.toContain('849');
    expect(rawStorage).not.toContain('"cvv"');
    expect(rawStorage).toContain('•••• •••• •••• 1111');
  });
});
