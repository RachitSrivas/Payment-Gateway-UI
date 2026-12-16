import { useCallback, useMemo, useState } from 'react';
import type {
  Currency,
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormTouched,
  PaymentFormValues,
} from '../types/payment';
import { detectCardType, formatCardNumber, getCvvLength, stripNonDigits } from '../utils/cardUtils';
import { formatAmountInput, formatExpiryInput } from '../utils/formatters';
import { validateField, validatePaymentForm } from '../utils/validation';

const INITIAL_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

const INITIAL_TOUCHED: PaymentFormTouched = {
  cardholderName: false,
  cardNumber: false,
  expiryDate: false,
  cvv: false,
  amount: false,
};

export function usePaymentForm() {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<PaymentFormTouched>(INITIAL_TOUCHED);
  const [dirty, setDirty] = useState<PaymentFormTouched>(INITIAL_TOUCHED);

  const cardType = useMemo(
    () => detectCardType(values.cardNumber),
    [values.cardNumber]
  );

  const allErrors = useMemo(() => validatePaymentForm(values), [values]);

  const visibleErrors = useMemo<PaymentFormErrors>(() => {
    const next: PaymentFormErrors = {};
    (Object.keys(allErrors) as PaymentFormField[]).forEach((field) => {
      if (touched[field] || dirty[field]) {
        next[field] = allErrors[field];
      }
    });
    return next;
  }, [allErrors, dirty, touched]);

  const isValid = useMemo(
    () => Object.keys(allErrors).length === 0,
    [allErrors]
  );

  const handleFieldChange = useCallback(
    (field: PaymentFormField, rawValue: string) => {
      setValues((prev) => {
        let formattedValue = rawValue;

        if (field === 'cardNumber') {
          formattedValue = formatCardNumber(rawValue);
          const nextCardType = detectCardType(formattedValue);
          const nextMaxCvv = getCvvLength(nextCardType);
          return {
            ...prev,
            cardNumber: formattedValue,
            cvv: prev.cvv.slice(0, nextMaxCvv),
          };
        }

        if (field === 'expiryDate') {
          formattedValue = formatExpiryInput(rawValue, prev.expiryDate);
        } else if (field === 'cvv') {
          const maxCvv = getCvvLength(detectCardType(prev.cardNumber));
          formattedValue = stripNonDigits(rawValue).slice(0, maxCvv);
        } else if (field === 'amount') {
          formattedValue = formatAmountInput(rawValue);
        }

        return {
          ...prev,
          [field]: formattedValue,
        };
      });

      setDirty((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
    },
    []
  );

  const handleFieldBlur = useCallback((field: PaymentFormField) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }, []);

  const handleCurrencyChange = useCallback((currency: Currency) => {
    setValues((prev) => ({ ...prev, currency }));
  }, []);

  const getFieldError = useCallback(
    (field: PaymentFormField) => {
      if (!touched[field] && !dirty[field]) {
        return undefined;
      }
      return validateField(field, values);
    },
    [dirty, touched, values]
  );

  const resetForm = useCallback(() => {
    setValues(INITIAL_VALUES);
    setTouched(INITIAL_TOUCHED);
    setDirty(INITIAL_TOUCHED);
  }, []);

  return {
    values,
    cardType,
    errors: visibleErrors,
    isValid,
    handleFieldChange,
    handleFieldBlur,
    handleCurrencyChange,
    getFieldError,
    resetForm,
  };
}
