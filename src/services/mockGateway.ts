import type { GatewayResponse, PaymentPayload } from '../types/payment';

export type GatewayErrorCode = 'ABORTED' | 'NETWORK_ERROR';

export class GatewayRequestError extends Error {
  readonly code: GatewayErrorCode;

  constructor(message: string, code: GatewayErrorCode) {
    super(message);
    this.name = code === 'ABORTED' ? 'AbortError' : 'GatewayNetworkError';
    this.code = code;
  }
}

const FAILURE_REASONS = [
  'Insufficient funds',
  'Payment declined by issuing bank',
  'Card security verification failed',
  'Transaction limit exceeded',
] as const;

const NORMAL_LATENCY_MS = 2000;
const TIMEOUT_LATENCY_MS = 8000;

function pickFailureReason(): string {
  const index = Math.floor(Math.random() * FAILURE_REASONS.length);
  return FAILURE_REASONS[index];
}

function generateAuthorizationCode(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `AUTH-${random}`;
}

export function processMockPayment(
  payload: PaymentPayload,
  signal: AbortSignal
): Promise<GatewayResponse> {
  if (signal.aborted) {
    return Promise.reject(
      new GatewayRequestError('Payment request was cancelled.', 'ABORTED')
    );
  }

  const roll = Math.random();
  const isTimeout = roll >= 0.85;
  const isFailure = roll >= 0.6 && roll < 0.85;
  const latencyMs = isTimeout ? TIMEOUT_LATENCY_MS : NORMAL_LATENCY_MS;

  return new Promise<GatewayResponse>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timerId);
      signal.removeEventListener('abort', handleAbort);
    };

    const handleAbort = () => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      reject(
        new GatewayRequestError(
          'Payment request aborted due to timeout.',
          'ABORTED'
        )
      );
    };

    const timerId = window.setTimeout(() => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();

      const processedAt = new Date().toISOString();

      if (isFailure || isTimeout) {
        resolve({
          status: 'failed',
          transactionId: payload.transactionId,
          processedAt,
          reason: isTimeout
            ? 'Upstream bank gateway did not respond in time'
            : pickFailureReason(),
        });
        return;
      }

      resolve({
        status: 'success',
        transactionId: payload.transactionId,
        processedAt,
        authorizationCode: generateAuthorizationCode(),
      });
    }, latencyMs);

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}
