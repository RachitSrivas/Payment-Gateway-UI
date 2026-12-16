import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import * as mockGateway from '../services/mockGateway';
import { usePaymentStore } from '../store/paymentStore';

describe('PaymentPage UI flow and accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePaymentStore.getState().clearHistory();
    usePaymentStore.getState().resetPayment();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates inputs in real time, keeps submit disabled until valid, and moves focus on result', async () => {
    const user = userEvent.setup();
    vi.spyOn(mockGateway, 'processMockPayment').mockResolvedValue({
      status: 'success',
      transactionId: 'id-1',
      processedAt: new Date().toISOString(),
      authorizationCode: 'AUTH-998877',
    });

    render(<App />);

    const submitButton = screen.getByRole('button', { name: /pay/i });
    expect(submitButton).toBeDisabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText(/cardholder name/i);
    const cardInput = screen.getByLabelText(/card number/i);
    const expiryInput = screen.getByLabelText(/expiry date/i);
    const cvvInput = screen.getByLabelText(/cvv/i);
    const amountInput = screen.getByLabelText(/amount/i);
    const currencySelect = screen.getByLabelText(/currency/i);

    await user.type(cardInput, '4111111111111112');
    expect(screen.getByText(/card number is invalid/i)).toBeInTheDocument();
    expect(cardInput).toHaveAttribute('aria-invalid', 'true');
    expect(cardInput).toHaveAttribute('aria-describedby', 'card-number-error');

    await user.clear(cardInput);
    await user.type(cardInput, '4111111111111111');
    expect(
      screen.getAllByLabelText(/detected card network: visa/i)
    ).toHaveLength(2);

    await user.type(nameInput, 'Ananya Sharma');
    await user.type(expiryInput, '0828');
    await user.type(cvvInput, '123');
    await user.selectOptions(currencySelect, 'USD');
    await user.type(amountInput, '250');

    expect(submitButton).toBeEnabled();
    await user.click(submitButton);

    const heading = await screen.findByRole('heading', { name: /payment approved/i });
    expect(heading).toHaveFocus();
  });

  it('handles corrupted localStorage gracefully and renders transaction details modal', async () => {
    window.localStorage.setItem('vetrapay_transactions_v1', '{invalid-json');
    const user = userEvent.setup();

    vi.spyOn(mockGateway, 'processMockPayment').mockResolvedValue({
      status: 'failed',
      transactionId: 'id-2',
      processedAt: new Date().toISOString(),
      reason: 'Insufficient funds',
    });

    render(<App />);
    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/cardholder name/i), 'Rohan Verma');
    await user.type(screen.getByLabelText(/card number/i), '5500000000000004');
    await user.type(screen.getByLabelText(/expiry date/i), '0928');
    await user.type(screen.getByLabelText(/cvv/i), '456');
    await user.type(screen.getByLabelText(/amount/i), '900');

    await user.click(screen.getByRole('button', { name: /pay/i }));

    await screen.findByRole('heading', { name: /payment declined/i });
    expect(screen.getByText(/insufficient funds/i)).toBeInTheDocument();

    const txItem = screen.getByRole('button', { name: /view transaction/i });
    await user.click(txItem);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/transaction details/i)).toBeInTheDocument();
  });

  it('supports Amex 4-digit CVV and disables retry after 3 failed attempts', async () => {
    const user = userEvent.setup();

    vi.spyOn(mockGateway, 'processMockPayment').mockResolvedValue({
      status: 'failed',
      transactionId: 'id-amex',
      processedAt: new Date().toISOString(),
      reason: 'Payment declined by issuing bank',
    });

    render(<App />);

    await user.type(screen.getByLabelText(/cardholder name/i), 'Vikram Mehta');
    await user.type(screen.getByLabelText(/card number/i), '378282246310005');
    expect(
      screen.getAllByLabelText(/detected card network: american express/i)
    ).toHaveLength(2);

    await user.type(screen.getByLabelText(/expiry date/i), '1029');
    await user.type(screen.getByLabelText(/cvv/i), '1234');
    await user.type(screen.getByLabelText(/amount/i), '4500');

    await user.click(screen.getByRole('button', { name: /pay/i }));

    await screen.findAllByText(/attempt 1 of 3/i);
    await user.click(screen.getByRole('button', { name: /retry payment/i }));

    await screen.findAllByText(/attempt 2 of 3/i);
    await user.click(screen.getByRole('button', { name: /retry payment/i }));

    await screen.findAllByText(/attempt 3 of 3/i);
    expect(
      screen.getByRole('button', { name: /retry disabled/i })
    ).toBeDisabled();
    expect(
      screen.getByText(/maximum retry attempts reached/i)
    ).toBeInTheDocument();
  });

  it('shows specific validation errors for expired card, invalid CVV, and invalid amount', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cardInput = screen.getByLabelText(/card number/i);
    const expiryInput = screen.getByLabelText(/expiry date/i);
    const cvvInput = screen.getByLabelText(/cvv/i);
    const amountInput = screen.getByLabelText(/amount/i);

    await user.type(cardInput, '4111111111111111');
    await user.type(expiryInput, '0120');
    await user.type(cvvInput, '12');
    await user.type(amountInput, '0');
    await user.tab();

    expect(screen.getByText(/card has expired/i)).toBeInTheDocument();
    expect(screen.getByText(/cvv must be 3 digits/i)).toBeInTheDocument();
    expect(
      screen.getByText(/amount must be greater than zero/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pay/i })).toBeDisabled();
  });
});
