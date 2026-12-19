import { useState } from 'react';
import { AlertCircle, CreditCard, Info } from 'lucide-react';
import { COD_MAX_PAYABLE, formatINR } from '../utils/pricing.js';
import {
  ALL_BANKS,
  DEMO_CARD,
  FAIL_UPI_ID,
  MOCK_UPI_APPS,
  QUICK_BANKS,
  SAVED_CARD,
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  validateCard,
  validateUpiId,
} from '../utils/validation.js';

export default function PaymentMethods({
  method,
  onSelectMethod,
  upiId,
  onUpiChange,
  card,
  onCardChange,
  bank,
  onBankChange,
  isCodEligible,
  submittedAttempt,
  disabled,
  rememberMethod,
  onRememberMethodChange,
}) {
  const [touched, setTouched] = useState({});

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const shouldShowError = (field) => Boolean(submittedAttempt || touched[field]);

  const upiValidation = validateUpiId(upiId);
  const cardValidation = validateCard(card);
  const detectedNetwork = card.useSavedCard
    ? SAVED_CARD.network
    : detectCardNetwork(card.number);

  const handleUseDemoCard = () => {
    onCardChange({
      useSavedCard: false,
      holderName: DEMO_CARD.holderName,
      number: DEMO_CARD.number,
      expiry: DEMO_CARD.expiry,
      cvv: DEMO_CARD.cvv,
    });
    setTouched((prev) => ({
      ...prev,
      holderName: true,
      number: true,
      expiry: true,
      cvv: true,
    }));
  };

  const handleSelectUpiApp = (demoId) => {
    onUpiChange(demoId);
    markTouched('upiId');
  };

  return (
    <div className="payment-methods-wrap">
      <div role="radiogroup" aria-label="Payment method" className="payment-list">
        {/* A. UPI */}
        <div className={`payment-option ${method === 'upi' ? 'payment-option--active' : ''}`}>
          <label className="payment-option__header">
            <span className="payment-option__radio-row">
              <input
                type="radio"
                name="payment-method"
                value="upi"
                checked={method === 'upi'}
                disabled={disabled}
                onChange={() => onSelectMethod('upi')}
                className="kf-radio"
              />
              <span>
                <span className="payment-option__title">UPI</span>
                <span className="payment-option__subtitle">
                  Google Pay, PhonePe, Paytm or manual UPI ID
                </span>
              </span>
            </span>
            <span className="mono-sm muted-text">INSTANT</span>
          </label>

          {method === 'upi' && (
            <div className="payment-option__panel">
              <div className="upi-apps-grid">
                {MOCK_UPI_APPS.map((app) => {
                  const isActive = upiId.trim().toLowerCase() === app.demoId;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectUpiApp(app.demoId)}
                      className={`keycap-btn choice-chip ${isActive ? 'choice-chip--active' : ''}`}
                    >
                      {app.label}
                    </button>
                  );
                })}
              </div>

              <div className="form-field">
                <label htmlFor="upi-id-input" className="form-label">
                  UPI ID / Virtual Payment Address
                </label>
                <input
                  id="upi-id-input"
                  type="text"
                  value={upiId}
                  disabled={disabled}
                  autoComplete="off"
                  placeholder="e.g. aarav@okicici"
                  onChange={(event) => onUpiChange(event.target.value)}
                  onBlur={() => markTouched('upiId')}
                  aria-invalid={shouldShowError('upiId') && !upiValidation.valid ? 'true' : 'false'}
                  aria-describedby="upi-helper-msg"
                  className={`form-input font-mono ${
                    shouldShowError('upiId') && !upiValidation.valid ? 'form-input--error' : ''
                  }`}
                />
                {shouldShowError('upiId') && !upiValidation.valid ? (
                  <p id="upi-helper-msg" role="alert" className="inline-error">
                    <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>{upiValidation.error}</span>
                  </p>
                ) : (
                  <p id="upi-helper-msg" className="form-hint">
                    <Info size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      Demo format only — real UPI accounts are not verified. Use{' '}
                      <code>{FAIL_UPI_ID}</code> to test a simulated payment failure.
                    </span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* B. CARD */}
        <div className={`payment-option ${method === 'card' ? 'payment-option--active' : ''}`}>
          <label className="payment-option__header">
            <span className="payment-option__radio-row">
              <input
                type="radio"
                name="payment-method"
                value="card"
                checked={method === 'card'}
                disabled={disabled}
                onChange={() => onSelectMethod('card')}
                className="kf-radio"
              />
              <span>
                <span className="payment-option__title">Card</span>
                <span className="payment-option__subtitle">
                  Dummy test Visa, Mastercard or RuPay card
                </span>
              </span>
            </span>
            <span className="mono-sm muted-text">VISA · MC · RUPAY</span>
          </label>

          {method === 'card' && (
            <div className="payment-option__panel">
              <div className="card-demo-notice">
                <p>
                  <strong>Use dummy test details only.</strong> Card numbers and CVVs are never
                  saved, logged, or included in receipts.
                </p>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={handleUseDemoCard}
                  className="keycap-btn btn-paper"
                  style={{ height: '38px', padding: '0 12px', fontSize: '12px' }}
                >
                  Use demo card
                </button>
              </div>

              {/* Saved fictional masked card toggle */}
              <div className="saved-card-toggle">
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={card.useSavedCard}
                  onClick={() => onCardChange({ ...card, useSavedCard: true })}
                  className={`keycap-btn saved-card-option ${
                    card.useSavedCard ? 'saved-card-option--active' : ''
                  }`}
                >
                  <CreditCard size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    <strong>
                      {SAVED_CARD.network} •••• {SAVED_CARD.last4}
                    </strong>{' '}
                    <span className="muted-text">(Exp {SAVED_CARD.expiry})</span>
                  </span>
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={!card.useSavedCard}
                  onClick={() => onCardChange({ ...card, useSavedCard: false })}
                  className={`keycap-btn choice-chip ${
                    !card.useSavedCard ? 'choice-chip--active' : ''
                  }`}
                >
                  Enter test card
                </button>
              </div>

              {card.useSavedCard ? (
                <div className="form-field" style={{ maxWidth: '180px' }}>
                  <label htmlFor="saved-card-cvv" className="form-label">
                    CVV (any 3 digits)
                  </label>
                  <input
                    id="saved-card-cvv"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    disabled={disabled}
                    autoComplete="off"
                    value={card.cvv}
                    placeholder="123"
                    onChange={(event) =>
                      onCardChange({ ...card, cvv: event.target.value.replace(/\D/g, '').slice(0, 4) })
                    }
                    onBlur={() => markTouched('cvv')}
                    aria-invalid={shouldShowError('cvv') && Boolean(cardValidation.errors.cvv)}
                    aria-describedby={
                      shouldShowError('cvv') && cardValidation.errors.cvv ? 'card-cvv-err' : undefined
                    }
                    className={`form-input font-mono tabular-nums ${
                      shouldShowError('cvv') && cardValidation.errors.cvv ? 'form-input--error' : ''
                    }`}
                  />
                  {shouldShowError('cvv') && cardValidation.errors.cvv && (
                    <p id="card-cvv-err" role="alert" className="inline-error">
                      <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>{cardValidation.errors.cvv}</span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="card-fields-grid">
                  <div className="form-field card-fields-grid__full">
                    <label htmlFor="card-holder" className="form-label">
                      Cardholder name
                    </label>
                    <input
                      id="card-holder"
                      type="text"
                      disabled={disabled}
                      autoComplete="off"
                      value={card.holderName}
                      placeholder="Aarav Kulkarni"
                      onChange={(event) => onCardChange({ ...card, holderName: event.target.value })}
                      onBlur={() => markTouched('holderName')}
                      aria-invalid={
                        shouldShowError('holderName') && Boolean(cardValidation.errors.holderName)
                      }
                      aria-describedby={
                        shouldShowError('holderName') && cardValidation.errors.holderName
                          ? 'card-holder-err'
                          : undefined
                      }
                      className={`form-input ${
                        shouldShowError('holderName') && cardValidation.errors.holderName
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {shouldShowError('holderName') && cardValidation.errors.holderName && (
                      <p id="card-holder-err" role="alert" className="inline-error">
                        <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                        <span>{cardValidation.errors.holderName}</span>
                      </p>
                    )}
                  </div>

                  <div className="form-field card-fields-grid__full">
                    <div className="form-label-row">
                      <label htmlFor="card-number" className="form-label">
                        Test card number
                      </label>
                      <span
                        className={`mono-sm ${detectedNetwork ? 'text-success' : 'muted-text'}`}
                      >
                        {detectedNetwork ? `DETECTED: ${detectedNetwork}` : 'VISA / MC / RUPAY'}
                      </span>
                    </div>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      maxLength={23}
                      disabled={disabled}
                      autoComplete="off"
                      value={card.number}
                      placeholder="4111 1111 1111 1111"
                      onChange={(event) =>
                        onCardChange({ ...card, number: formatCardNumber(event.target.value) })
                      }
                      onBlur={() => markTouched('number')}
                      aria-invalid={
                        shouldShowError('number') && Boolean(cardValidation.errors.number)
                      }
                      aria-describedby={
                        shouldShowError('number') && cardValidation.errors.number
                          ? 'card-number-err'
                          : undefined
                      }
                      className={`form-input font-mono tabular-nums ${
                        shouldShowError('number') && cardValidation.errors.number
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {shouldShowError('number') && cardValidation.errors.number && (
                      <p id="card-number-err" role="alert" className="inline-error">
                        <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                        <span>{cardValidation.errors.number}</span>
                      </p>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="card-expiry" className="form-label">
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="card-expiry"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      disabled={disabled}
                      autoComplete="off"
                      value={card.expiry}
                      placeholder="08/29"
                      onChange={(event) =>
                        onCardChange({ ...card, expiry: formatExpiry(event.target.value) })
                      }
                      onBlur={() => markTouched('expiry')}
                      aria-invalid={
                        shouldShowError('expiry') && Boolean(cardValidation.errors.expiry)
                      }
                      aria-describedby={
                        shouldShowError('expiry') && cardValidation.errors.expiry
                          ? 'card-expiry-err'
                          : undefined
                      }
                      className={`form-input font-mono tabular-nums ${
                        shouldShowError('expiry') && cardValidation.errors.expiry
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {shouldShowError('expiry') && cardValidation.errors.expiry && (
                      <p id="card-expiry-err" role="alert" className="inline-error">
                        <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                        <span>{cardValidation.errors.expiry}</span>
                      </p>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="card-cvv" className="form-label">
                      CVV
                    </label>
                    <input
                      id="card-cvv"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      disabled={disabled}
                      autoComplete="off"
                      value={card.cvv}
                      placeholder="123"
                      onChange={(event) =>
                        onCardChange({
                          ...card,
                          cvv: event.target.value.replace(/\D/g, '').slice(0, 4),
                        })
                      }
                      onBlur={() => markTouched('cvv')}
                      aria-invalid={shouldShowError('cvv') && Boolean(cardValidation.errors.cvv)}
                      aria-describedby={
                        shouldShowError('cvv') && cardValidation.errors.cvv
                          ? 'card-cvv-err'
                          : undefined
                      }
                      className={`form-input font-mono tabular-nums ${
                        shouldShowError('cvv') && cardValidation.errors.cvv
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {shouldShowError('cvv') && cardValidation.errors.cvv && (
                      <p id="card-cvv-err" role="alert" className="inline-error">
                        <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                        <span>{cardValidation.errors.cvv}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* C. NET BANKING */}
        <div
          className={`payment-option ${method === 'netbanking' ? 'payment-option--active' : ''}`}
        >
          <label className="payment-option__header">
            <span className="payment-option__radio-row">
              <input
                type="radio"
                name="payment-method"
                value="netbanking"
                checked={method === 'netbanking'}
                disabled={disabled}
                onChange={() => onSelectMethod('netbanking')}
                className="kf-radio"
              />
              <span>
                <span className="payment-option__title">Net banking</span>
                <span className="payment-option__subtitle">
                  Direct mock transfer — no external bank redirects
                </span>
              </span>
            </span>
            <span className="mono-sm muted-text">MOCK LIST</span>
          </label>

          {method === 'netbanking' && (
            <div className="payment-option__panel">
              <div className="bank-picks-grid">
                {QUICK_BANKS.map((bankName) => {
                  const isActive = bank === bankName;
                  const shortLabel = bankName
                    .replace('State Bank of India', 'SBI')
                    .replace('Kotak Mahindra Bank', 'Kotak')
                    .replace(' Bank', '');
                  return (
                    <button
                      key={bankName}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        onBankChange(bankName);
                        markTouched('bank');
                      }}
                      className={`keycap-btn choice-chip ${isActive ? 'choice-chip--active' : ''}`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="form-field">
                <label htmlFor="bank-select" className="form-label">
                  All supported mock banks
                </label>
                <select
                  id="bank-select"
                  value={bank}
                  disabled={disabled}
                  onChange={(event) => {
                    onBankChange(event.target.value);
                    markTouched('bank');
                  }}
                  aria-invalid={shouldShowError('bank') && !bank ? 'true' : 'false'}
                  aria-describedby={shouldShowError('bank') && !bank ? 'bank-err' : undefined}
                  className={`form-input ${shouldShowError('bank') && !bank ? 'form-input--error' : ''}`}
                >
                  <option value="">Select a bank...</option>
                  {ALL_BANKS.map((bankName) => (
                    <option key={bankName} value={bankName}>
                      {bankName}
                    </option>
                  ))}
                </select>
                {shouldShowError('bank') && !bank && (
                  <p id="bank-err" role="alert" className="inline-error">
                    <AlertCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Select a bank to continue.</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* D. CASH ON DELIVERY */}
        <div
          className={`payment-option ${method === 'cod' ? 'payment-option--active' : ''} ${
            !isCodEligible ? 'payment-option--disabled' : ''
          }`}
        >
          <label className="payment-option__header">
            <span className="payment-option__radio-row">
              <input
                type="radio"
                name="payment-method"
                value="cod"
                checked={method === 'cod'}
                disabled={disabled || !isCodEligible}
                onChange={() => onSelectMethod('cod')}
                className="kf-radio"
              />
              <span>
                <span className="payment-option__title">Cash on delivery</span>
                <span className="payment-option__subtitle">
                  {isCodEligible
                    ? 'Pay when your order arrives (no online payment now)'
                    : `Unavailable for orders of ${formatINR(COD_MAX_PAYABLE)} or more`}
                </span>
              </span>
            </span>
            <span className={`mono-sm ${isCodEligible ? 'text-success' : 'muted-text'}`}>
              {isCodEligible ? `BELOW ${formatINR(COD_MAX_PAYABLE)}` : 'UNAVAILABLE'}
            </span>
          </label>

          {!isCodEligible && (
            <div className="payment-option__panel">
              <p className="form-hint">
                <Info size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  Cash on Delivery is available only when the final payable amount is strictly below{' '}
                  {formatINR(COD_MAX_PAYABLE)}. Choose UPI, Card, or Net Banking to continue.
                </span>
              </p>
            </div>
          )}
        </div>
      </div>

      <label className="remember-row">
        <input
          type="checkbox"
          checked={rememberMethod}
          disabled={disabled}
          onChange={(event) => onRememberMethodChange(event.target.checked)}
          className="kf-checkbox"
        />
        <span>Remember last-used payment method (no card numbers, CVVs, or UPI IDs stored).</span>
      </label>
    </div>
  );
}
