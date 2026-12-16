import { useEffect } from 'react';
import { CardPreview } from '../components/card/CardPreview';
import { AppHeader } from '../components/layout/AppHeader';
import { PaymentForm } from '../components/payment/PaymentForm';
import { PaymentStatusScreen } from '../components/payment/PaymentStatusScreen';
import { TransactionDetails } from '../components/transactions/TransactionDetails';
import { TransactionHistory } from '../components/transactions/TransactionHistory';
import { usePaymentForm } from '../hooks/usePaymentForm';
import { usePaymentStore } from '../store/paymentStore';

export function PaymentPage() {
  const {
    values,
    cardType,
    errors,
    isValid,
    handleFieldChange,
    handleFieldBlur,
    handleCurrencyChange,
    resetForm,
  } = usePaymentForm();

  const status = usePaymentStore((state) => state.status);
  const currentTransactionId = usePaymentStore(
    (state) => state.currentTransactionId
  );
  const currentPayload = usePaymentStore((state) => state.currentPayload);
  const attempt = usePaymentStore((state) => state.attempt);
  const maxAttempts = usePaymentStore((state) => state.maxAttempts);
  const result = usePaymentStore((state) => state.result);
  const transactions = usePaymentStore((state) => state.transactions);
  const selectedTransactionId = usePaymentStore(
    (state) => state.selectedTransactionId
  );
  const submitPayment = usePaymentStore((state) => state.submitPayment);
  const retryPayment = usePaymentStore((state) => state.retryPayment);
  const resetPayment = usePaymentStore((state) => state.resetPayment);
  const selectTransaction = usePaymentStore((state) => state.selectTransaction);
  const clearHistory = usePaymentStore((state) => state.clearHistory);
  const cancelActiveRequest = usePaymentStore(
    (state) => state.cancelActiveRequest
  );

  useEffect(() => {
    return () => {
      cancelActiveRequest();
    };
  }, [cancelActiveRequest]);

  const selectedTransaction =
    transactions.find((tx) => tx.id === selectedTransactionId) ?? null;

  const handleSubmit = () => {
    if (!isValid || status === 'Processing') {
      return;
    }

    const numericAmount = Number(values.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return;
    }

    void submitPayment({
      cardholderName: values.cardholderName.trim(),
      cardNumber: values.cardNumber,
      expiryDate: values.expiryDate,
      cvv: values.cvv,
      amount: numericAmount,
      currency: values.currency,
    });
  };

  const handleReset = () => {
    resetPayment();
    resetForm();
  };

  const activeAmount =
    currentPayload?.amount ??
    (Number.isFinite(Number(values.amount)) ? Number(values.amount) : 0);
  const activeCurrency = currentPayload?.currency ?? values.currency;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <section
            aria-label="Checkout Workspace"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7 lg:col-span-7"
          >
            {status === 'Idle' || !currentTransactionId ? (
              <PaymentForm
                values={values}
                errors={errors}
                cardType={cardType}
                isValid={isValid}
                isProcessing={false}
                onFieldChange={handleFieldChange}
                onFieldBlur={handleFieldBlur}
                onCurrencyChange={handleCurrencyChange}
                onSubmit={handleSubmit}
              />
            ) : (
              <PaymentStatusScreen
                status={status}
                transactionId={currentTransactionId}
                attempt={attempt}
                maxAttempts={maxAttempts}
                amount={activeAmount}
                currency={activeCurrency}
                result={result}
                onRetry={() => void retryPayment()}
                onReset={handleReset}
              />
            )}
          </section>

          <aside
            aria-label="Live Card Preview"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Card Preview
              </h2>
              <span className="text-xs text-slate-500">Live updates</span>
            </div>

            <CardPreview
              cardholderName={values.cardholderName}
              cardNumber={values.cardNumber}
              expiryDate={values.expiryDate}
              cardType={cardType}
              amount={values.amount}
              currency={values.currency}
            />
          </aside>
        </div>

        <TransactionHistory
          transactions={transactions}
          selectedId={selectedTransactionId}
          onSelect={(id) => selectTransaction(id)}
          onClearHistory={clearHistory}
        />
      </main>

      <TransactionDetails
        transaction={selectedTransaction}
        onClose={() => selectTransaction(null)}
      />
    </div>
  );
}
