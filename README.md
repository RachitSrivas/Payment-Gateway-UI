# VetraPay — Simulated Payment Gateway UI

A modern, accessible, responsive Payment Gateway & Checkout application built with React, TypeScript, Tailwind CSS, and Zustand. Designed to model real-world payment workflows including real-time Luhn card validation, live card network detection, `AbortController`-based 6-second timeout cancellation, idempotent retries, and resilient `localStorage` transaction history.

> **Disclaimer:** This is a frontend simulation project created for evaluation purposes. No real payment processing, card tokenization, or financial settlement takes place, and no external payment SDKs (Stripe, Razorpay, PayPal, etc.) are used.

## Features

- **Real-Time Payment Form & Validation**
  - Validates Cardholder Name, Card Number (Luhn algorithm), Expiry Date (`MM/YY`, rejecting past dates), CVV (3 digits for Visa/Mastercard, 4 digits for Amex), and Amount (`> 0`).
  - Displays field-specific errors progressively while typing or after blur rather than flashing all errors on initial load.
  - Auto-formats card numbers in groups of 4 digits and automatically detects Visa, Mastercard, and American Express with a live network badge.
  - Supports **INR (₹)** and **USD ($)** currency switching.
  - Keeps the Pay button disabled until all fields are valid and blocks duplicate submissions.
- **Live Card Preview**
  - Updates immediately as cardholder name, card number, and expiry date are entered.
  - Adapts visual surface styling per detected card network.
  - Never renders the CVV inside the preview.
- **Simulated Mock Payment Gateway (`src/services/mockGateway.ts`)**
  - Accepts `PaymentPayload` and `AbortSignal`.
  - Simulates three randomized outcomes:
    - **Success (~60%):** Resolves in ~2 seconds with an authorization code.
    - **Failed (~25%):** Resolves in ~2 seconds with a readable decline reason (e.g., *Insufficient funds*).
    - **Timeout (~15%):** Delays response for ~8 seconds so the frontend's 6-second `AbortController` cancels the request cleanly.
  - Cleans up timers and abort listeners deterministically and handles network errors separately from gateway decline responses.
- **Full Payment Lifecycle & Focus Management**
  - Manages `Idle`, `Processing`, `Success`, `Failed`, and `Timeout` states globally in Zustand.
  - Moves keyboard/screen-reader focus to the status heading on state transitions (`tabIndex={-1}`).
- **Idempotency & Retry Handling**
  - Generates a unique UUID via `crypto.randomUUID()` before the first attempt.
  - Allows up to **3 attempts** per transaction on `Failed` or `Timeout` outcomes (`Attempt X of 3`).
  - Reuses the same transaction ID across retries and updates the existing transaction history record in place without creating duplicates.
  - Disables retry and presents a final failure banner once 3 unsuccessful attempts are reached.
- **Transaction History & Details Modal**
  - Lists transactions newest-first with ID, amount, currency, status badge, attempt count, and timestamp.
  - Persists safely to `localStorage` without ever storing CVVs or full card numbers (only masked last-4 metadata).
  - Handles malformed or corrupted `localStorage` data gracefully.
  - Includes an accessible Transaction Details dialog (`Escape` and backdrop dismissible).

## Technology Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4
- **State Management:** Zustand
- **Icons:** Lucide React
- **Testing:** Vitest + React Testing Library

## Project Structure

```text
src/
  components/
    card/
      CardInput.tsx
      CardPreview.tsx
    common/
      CardNetworkBadge.tsx
      StatusBadge.tsx
    layout/
      AppHeader.tsx
    payment/
      CurrencySelector.tsx
      PaymentForm.tsx
      PaymentStatusScreen.tsx
    transactions/
      TransactionDetails.tsx
      TransactionHistory.tsx
  hooks/
    usePaymentForm.ts
  pages/
    PaymentPage.tsx
  services/
    mockGateway.ts
  store/
    paymentStore.ts
  test/
    mockGateway.test.ts
    paymentFlow.test.tsx
    paymentStore.test.ts
    setup.ts
    validation.test.ts
  types/
    payment.ts
  utils/
    cardUtils.ts
    formatters.ts
    storage.ts
    validation.ts
  App.tsx
  index.css
  main.tsx
```

## Getting Started

### Prerequisites

- Node.js 18+ (tested with Node.js 22)
- npm 9+

### Installation

```bash
git clone https://github.com/RachitSrivas/Payment-Gateway-UI.git
cd Payment-Gateway-UI
npm install
```

### Development

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Testing & Linting

```bash
npm test
npm run lint
```

### Production Build

```bash
npm run build
npm run preview
```

## Payment Simulation, Retry & Persistence Details

### Payment Simulation

All gateway randomness and latency simulation live inside `src/services/mockGateway.ts`:
- A request normally resolves in ~2000 ms for Success (60%) or Failed (25%).
- Simulated Timeout cases (15%) schedule resolution at 8000 ms.
- The Zustand store (`src/store/paymentStore.ts`) attaches an `AbortController` with a 6000 ms timeout timer. When 6 seconds elapse, the request is aborted via `controller.abort('timeout')`, the gateway cleans up its timer and event listener, and the UI transitions cleanly to `Timeout`.

### Retry & Idempotency

Before the initial request fires, `crypto.randomUUID()` creates an idempotent transaction ID. Retrying a `Failed` or `Timeout` transaction passes the exact same `transactionId` with an incremented `attempt` counter (up to `3`). History updates mutate the matching record in place rather than appending duplicate rows.

### LocalStorage Persistence

Transactions are serialized under the key `vetrapay_transactions_v1`. On startup, `loadTransactions()` parses and validates each entry defensively—discarding corrupted entries or invalid JSON—and converts any leftover `Processing` state from an interrupted tab reload into `Failed`. Full card numbers and CVVs are never persisted.

## Test Card Numbers (Luhn Valid)

| Network | Test Card Number | CVV Length |
| --- | --- | --- |
| Visa | `4111 1111 1111 1111` | 3 digits |
| Mastercard | `5500 0000 0000 0004` | 3 digits |
| American Express | `3782 8224 6310 005` | 4 digits |

## Assumptions & Limitations

- All payments are simulated client-side; no real network calls or PCI-DSS backend tokenization occur.
- Supported card networks are Visa, Mastercard, and American Express; other BIN ranges are rejected during validation.
- Supported currencies are INR and USD.
- Transaction history is scoped to the current browser origin via `localStorage`.

## Screenshots

- *Desktop Checkout & Live Card Preview (1280px)* — Add screenshot before submission
- *Payment Status & Retry Flow* — Add screenshot before submission
- *Mobile Responsive Layout (375px)* — Add screenshot before submission

## Deployment

- **Live Demo:** https://payment-gateway-ui-bay.vercel.app
- **Repository:** https://github.com/RachitSrivas/Payment-Gateway-UI
- Configured with `vercel.json` for single-page routing on Vercel (and works out of the box with `npm run build` / `dist` on Netlify).
