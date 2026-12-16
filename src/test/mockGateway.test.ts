import { afterEach, describe, expect, it, vi } from 'vitest';
import { GatewayRequestError, processMockPayment } from '../services/mockGateway';
import type { PaymentPayload } from '../types/payment';

const SAMPLE_PAYLOAD: PaymentPayload = {
  transactionId: 'tx-test-1234',
  cardholderName: 'Ananya Sharma',
  cardNumber: '4111 1111 1111 1111',
  expiryDate: '08/28',
  cvv: '123',
  amount: 500,
  currency: 'INR',
  attempt: 1,
};

describe('mockGateway', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('returns success when random roll is below 0.60 after ~2s', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.25);

    const controller = new AbortController();
    const promise = processMockPayment(SAMPLE_PAYLOAD, controller.signal);

    await vi.advanceTimersByTimeAsync(2000);
    const response = await promise;

    expect(response.status).toBe('success');
    expect(response.transactionId).toBe(SAMPLE_PAYLOAD.transactionId);
    expect(response.authorizationCode).toMatch(/^AUTH-\d{6}$/);
  });

  it('returns failed with reason when random roll is between 0.60 and 0.85', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.7);

    const controller = new AbortController();
    const promise = processMockPayment(SAMPLE_PAYLOAD, controller.signal);

    await vi.advanceTimersByTimeAsync(2000);
    const response = await promise;

    expect(response.status).toBe('failed');
    expect(response.reason).toBeTruthy();
  });

  it('aborts cleanly on AbortController signal before 8s timeout response', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.92);

    const controller = new AbortController();
    const promise = processMockPayment(SAMPLE_PAYLOAD, controller.signal);

    const rejection = expect(promise).rejects.toBeInstanceOf(GatewayRequestError);
    await vi.advanceTimersByTimeAsync(6000);
    controller.abort('timeout');

    await rejection;
  });
});
