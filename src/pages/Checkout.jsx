import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, X } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import PriceSummary from '../components/PriceSummary.jsx';
import PaymentMethods from '../components/PaymentMethods.jsx';
import { formatINR } from '../utils/pricing.js';
import {
  DELIVERY_SLOTS,
  INDIAN_STATES,
  SAVED_CARD,
  createOrderSnapshot,
  detectCardNetwork,
  getEstimatedDeliveryDate,
  simulateMockPayment,
  validateAddress,
  validatePayment,
} from '../utils/validation.js';
import { useShop } from '../context/ShopContext.jsx';

const EMPTY_ADDRESS_FORM = {
  id: null,
  fullName: '',
  mobile: '',
  addressLine: '',
  landmark: '',
  city: '',
  state: 'Karnataka',
  pinCode: '',
};

export default function Checkout() {
  const {
    bag,
    pricing,
    addresses,
    selectedAddress,
    lastPaymentMethod,
    selectAddress,
    saveAddress,
    removeCoupon,
    completeOrder,
  } = useShop();

  const navigate = useNavigate();

  const [deliverySlotId, setDeliverySlotId] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState(() =>
    lastPaymentMethod === 'cod' && !pricing.isCodEligible ? 'upi' : lastPaymentMethod
  );
  const [rememberMethod, setRememberMethod] = useState(true);

  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({
    useSavedCard: true,
    holderName: '',
    number: '',
    expiry: '',
    cvv: '',
  });
  const [bank, setBank] = useState('');

  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const submittingRef = useRef(false);

  // Address modal state ('none' | 'choose' | 'form')
  const [addressDialogMode, setAddressDialogMode] = useState('none');
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS_FORM);
  const [addressTouched, setAddressTouched] = useState({});
  const [addressSubmitAttempted, setAddressSubmitAttempted] = useState(false);
  const modalCloseBtnRef = useRef(null);
  const modalDialogRef = useRef(null);
  const lastTriggerRef = useRef(null);

  // Revalidate COD eligibility whenever payable changes
  useEffect(() => {
    if (paymentMethod === 'cod' && !pricing.isCodEligible) {
      setPaymentMethod('upi');
      setStatusAnnouncement(
        'Cash on Delivery was deselected because the final payable amount is ₹5,000 or more.'
      );
    }
  }, [paymentMethod, pricing.isCodEligible]);

  // Dialog Escape + focus management
  useEffect(() => {
    if (addressDialogMode === 'none') return undefined;
    modalCloseBtnRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        closeAddressDialog();
        return;
      }
      if (event.key === 'Tab' && modalDialogRef.current) {
        const focusables = modalDialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [addressDialogMode]);

  const openAddressDialog = (mode, addressToEdit = null, triggerEl = null) => {
    if (triggerEl) lastTriggerRef.current = triggerEl;
    if (mode === 'form') {
      setAddressForm(addressToEdit ? { ...addressToEdit } : { ...EMPTY_ADDRESS_FORM });
      setAddressTouched({});
      setAddressSubmitAttempted(false);
    }
    setAddressDialogMode(mode);
  };

  const closeAddressDialog = () => {
    setAddressDialogMode('none');
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus?.();
    });
  };

  const addressValidation = useMemo(() => validateAddress(addressForm), [addressForm]);

  const handleAddressSave = (event) => {
    event.preventDefault();
    setAddressSubmitAttempted(true);
    if (!addressValidation.valid) return;
    saveAddress(addressForm);
    closeAddressDialog();
  };

  const selectedAddressValid = Boolean(selectedAddress && validateAddress(selectedAddress).valid);
  const paymentValidation = useMemo(
    () =>
      validatePayment({
        method: paymentMethod,
        upiId,
        card,
        bank,
        isCodEligible: pricing.isCodEligible,
      }),
    [paymentMethod, upiId, card, bank, pricing.isCodEligible]
  );

  const canSubmit =
    !pricing.isEmpty &&
    selectedAddressValid &&
    paymentValidation.valid &&
    !isProcessing;

  const estimatedDate = useMemo(
    () => getEstimatedDeliveryDate(deliverySlotId),
    [deliverySlotId]
  );

  const ctaLabel = isProcessing
    ? 'Processing...'
    : paymentMethod === 'cod'
      ? `Place order · ${formatINR(pricing.payable)}`
      : `Pay ${formatINR(pricing.payable)}`;

  const handleSelectMethod = (nextMethod) => {
    setPaymentMethod(nextMethod);
    setPaymentError('');
    setStatusAnnouncement('');
    setSubmittedAttempt(false);
  };

  const handleSubmitOrder = async () => {
    if (submittingRef.current || isProcessing) return;
    setSubmittedAttempt(true);
    setPaymentError('');

    // Revalidate right before submitting
    if (pricing.isEmpty || !selectedAddressValid || !paymentValidation.valid) {
      setStatusAnnouncement('Please fix the highlighted checkout fields before continuing.');
      return;
    }

    submittingRef.current = true;
    setIsProcessing(true);
    setStatusAnnouncement('Processing simulated payment. Please wait.');

    const paymentDetailLabel =
      paymentMethod === 'card'
        ? card.useSavedCard
          ? `${SAVED_CARD.network} •••• ${SAVED_CARD.last4}`
          : `${detectCardNetwork(card.number) || 'Card'} •••• ${card.number.replace(/\D/g, '').slice(-4)}`
        : paymentMethod === 'netbanking'
          ? bank
          : '';

    // Capture immutable order snapshot BEFORE awaiting delay
    const snapshot = createOrderSnapshot({
      bag,
      pricing,
      address: selectedAddress,
      deliverySlotId,
      paymentMethod,
      paymentDetailLabel,
    });

    const result = await simulateMockPayment({
      method: paymentMethod,
      upiId,
      delayMs: 1350,
    });

    if (!result.ok) {
      submittingRef.current = false;
      setIsProcessing(false);
      setPaymentError(result.error);
      setStatusAnnouncement(result.error);
      return;
    }

    completeOrder(snapshot, { rememberMethod, method: paymentMethod });
    setStatusAnnouncement('Simulated order confirmed.');
    navigate('/success', { replace: true });
  };

  if (pricing.isEmpty && !isProcessing) {
    return (
      <Layout>
        <div className="container placeholder-page">
          <div className="placeholder-card">
            <span className="mono-sm muted-text">04 / CHECKOUT</span>
            <h1 className="section-title">Your bag is empty.</h1>
            <p className="muted-text">
              Add hardware to your bag before proceeding to checkout. Empty orders cannot be placed.
            </p>
            <div className="placeholder-card__actions">
              <Link to="/" className="keycap-btn-dark btn-accent">
                Browse catalogue
              </Link>
              <Link to="/bag" className="keycap-btn btn-paper">
                View bag
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout hasMobileStickyBar>
      <div className="container">
        <div className="page-header">
          <Link to="/bag" className="back-link">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to bag</span>
          </Link>

          <div className="page-header__row">
            <div className="page-header__titles">
              <div className="page-header__eyebrow">
                <span className="accent-dot" aria-hidden="true" />
                <span className="mono-sm">04 / CHECKOUT</span>
              </div>
              <h1 className="page-title">Final details.</h1>
            </div>
            <span className="mono-md muted-text tabular-nums">
              {String(pricing.itemCount).padStart(2, '0')} ITEMS · {formatINR(pricing.payable)}
            </span>
          </div>
        </div>

        {/* Screen-reader live region for processing/failure/success */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {statusAnnouncement}
        </div>

        {/* Payment Failure Banner */}
        {paymentError && (
          <div role="alert" className="banner-warning">
            <div className="banner-dark__msg">
              <AlertCircle
                size={18}
                strokeWidth={1.75}
                style={{ color: 'var(--kf-error)', flexShrink: 0 }}
                aria-hidden="true"
              />
              <div>
                <strong>Payment failed.</strong> {paymentError}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleSubmitOrder}
                disabled={!canSubmit}
                className="keycap-btn-dark btn-dark"
                style={{ height: '38px' }}
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => handleSelectMethod('card')}
                className="keycap-btn btn-paper"
                style={{ height: '38px' }}
              >
                Use card instead
              </button>
            </div>
          </div>
        )}

        {/* Processing Status Banner */}
        {isProcessing && (
          <div role="status" className="banner-dark">
            <div className="banner-dark__msg">
              <Loader2 size={16} strokeWidth={2} className="spinner-icon" aria-hidden="true" />
              <span>
                {paymentMethod === 'cod'
                  ? 'Logging your simulated Cash on Delivery order...'
                  : 'Verifying simulated payment... Please do not refresh or close this tab.'}
              </span>
            </div>
          </div>
        )}

        <div className="bag-layout">
          {/* LEFT: Delivery + Payment */}
          <div className="checkout-main-col">
            {/* 1. DELIVERY SECTION */}
            <section aria-labelledby="delivery-heading" className="checkout-section">
              <div className="checkout-section__header">
                <div className="checkout-section__title-row">
                  <span className="mono-sm muted-text">01</span>
                  <h2 id="delivery-heading" className="coupons-group__title">
                    Delivery address
                  </h2>
                </div>
                <span className="mono-sm text-success">EST. {estimatedDate}</span>
              </div>

              <div className="address-card">
                {selectedAddress ? (
                  <div className="address-card__body">
                    <span className="accent-dot" style={{ marginTop: '6px' }} aria-hidden="true" />
                    <div className="address-card__details">
                      <div className="address-card__name-row">
                        <strong>{selectedAddress.fullName}</strong>
                        <span className="mono-sm address-selected-tag">SELECTED</span>
                      </div>
                      <p>
                        {selectedAddress.addressLine}
                        {selectedAddress.landmark ? `, ${selectedAddress.landmark}` : ''},{' '}
                        {selectedAddress.city}, {selectedAddress.state} {selectedAddress.pinCode}
                      </p>
                      <span className="mono-sm muted-text">+91 {selectedAddress.mobile}</span>
                    </div>
                  </div>
                ) : (
                  <p className="muted-text">No delivery address selected.</p>
                )}

                <div className="address-card__actions">
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={(event) => openAddressDialog('choose', null, event.currentTarget)}
                      className="keycap-btn btn-paper"
                    >
                      Change address
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={(event) =>
                      openAddressDialog('form', selectedAddress, event.currentTarget)
                    }
                    className="keycap-btn btn-paper"
                  >
                    Edit address
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={(event) => openAddressDialog('form', null, event.currentTarget)}
                    className="keycap-btn btn-paper"
                  >
                    Add new address
                  </button>
                </div>

                {/* Delivery Slot Selector */}
                <div className="delivery-slots">
                  <span className="mono-sm muted-text">DELIVERY SLOT</span>
                  <div className="delivery-slots__grid" role="radiogroup" aria-label="Delivery slot">
                    {DELIVERY_SLOTS.map((slot) => {
                      const isActive = deliverySlotId === slot.id;
                      return (
                        <label
                          key={slot.id}
                          className={`slot-card ${isActive ? 'slot-card--active' : ''}`}
                        >
                          <input
                            type="radio"
                            name="delivery-slot"
                            value={slot.id}
                            checked={isActive}
                            disabled={isProcessing}
                            onChange={() => setDeliverySlotId(slot.id)}
                            className="kf-radio"
                          />
                          <div>
                            <span className="slot-card__title">{slot.label}</span>
                            <span className="mono-sm muted-text" style={{ display: 'block' }}>
                              {slot.window} · {slot.feeLabel}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. PAYMENT SECTION */}
            <section aria-labelledby="payment-heading" className="checkout-section">
              <div className="checkout-section__header">
                <div className="checkout-section__title-row">
                  <span className="mono-sm muted-text">02</span>
                  <h2 id="payment-heading" className="coupons-group__title">
                    Payment method
                  </h2>
                </div>
                <span className="mono-sm muted-text">SIMULATED ONLY</span>
              </div>

              <PaymentMethods
                method={paymentMethod}
                onSelectMethod={handleSelectMethod}
                upiId={upiId}
                onUpiChange={(value) => {
                  setUpiId(value);
                  if (paymentError) setPaymentError('');
                }}
                card={card}
                onCardChange={(nextCard) => {
                  setCard(nextCard);
                  if (paymentError) setPaymentError('');
                }}
                bank={bank}
                onBankChange={(value) => {
                  setBank(value);
                  if (paymentError) setPaymentError('');
                }}
                isCodEligible={pricing.isCodEligible}
                submittedAttempt={submittedAttempt}
                disabled={isProcessing}
                rememberMethod={rememberMethod}
                onRememberMethodChange={setRememberMethod}
              />
            </section>
          </div>

          {/* RIGHT: Sticky Order Summary + Bag Items Preview */}
          <aside aria-label="Order summary" className="bag-summary-col">
            <div className="checkout-items-preview">
              <span className="mono-sm muted-text">
                BAG ITEMS ({String(pricing.itemCount).padStart(2, '0')})
              </span>
              <ul className="checkout-items-list">
                {bag.map((item) => (
                  <li key={item.key} className="checkout-item-row">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="checkout-item-row__img"
                    />
                    <div className="checkout-item-row__info">
                      <span className="checkout-item-row__name">{item.product.name}</span>
                      <span className="mono-sm muted-text">
                        {item.color} · {item.option} · ×{item.qty}
                      </span>
                    </div>
                    <span className="mono-md tabular-nums">
                      {formatINR(item.product.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <PriceSummary
              pricing={pricing}
              onRemoveCoupon={removeCoupon}
              showCouponLink
              showCheckoutButton={false}
            />

            <button
              type="button"
              onClick={handleSubmitOrder}
              disabled={!canSubmit}
              className="keycap-btn-dark btn-accent btn-accent--lg desktop-checkout-btn"
              style={{ marginTop: '12px' }}
            >
              {isProcessing && <Loader2 size={16} strokeWidth={2} className="spinner-icon" aria-hidden="true" />}
              <span>{ctaLabel}</span>
            </button>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Pay Bar */}
      <div className="mobile-sticky-bar">
        <div>
          <span className="mono-sm muted-text" style={{ display: 'block' }}>
            PAYABLE
          </span>
          <span className="mobile-sticky-bar__total tabular-nums">
            {formatINR(pricing.payable)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSubmitOrder}
          disabled={!canSubmit}
          className="keycap-btn-dark btn-accent"
          style={{ flex: 1, height: '48px' }}
        >
          {isProcessing && <Loader2 size={16} strokeWidth={2} className="spinner-icon" aria-hidden="true" />}
          <span>{ctaLabel}</span>
        </button>
      </div>

      {/* Address Modal Dialog */}
      {addressDialogMode !== 'none' && (
        <>
          <div className="sheet-backdrop" aria-hidden="true" onClick={closeAddressDialog} />
          <div
            ref={modalDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              addressDialogMode === 'choose'
                ? 'Choose delivery address'
                : addressForm.id
                  ? 'Edit delivery address'
                  : 'Add new delivery address'
            }
            className="modal-dialog popover-shadow"
          >
            <div className="modal-dialog__header">
              <h2 className="summary-card__title">
                {addressDialogMode === 'choose'
                  ? 'Choose address'
                  : addressForm.id
                    ? 'Edit address'
                    : 'Add new address'}
              </h2>
              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={closeAddressDialog}
                aria-label="Close address dialog"
                className="keycap-btn icon-btn"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {addressDialogMode === 'choose' ? (
              <div className="modal-dialog__body">
                {addresses.map((addr) => {
                  const isCurrent = selectedAddress?.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      className={`address-choice ${isCurrent ? 'address-choice--active' : ''}`}
                    >
                      <div>
                        <strong>{addr.fullName}</strong>
                        <p className="muted-text" style={{ fontSize: '13px', marginTop: '4px' }}>
                          {addr.addressLine}
                          {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city}, {addr.state}{' '}
                          {addr.pinCode}
                        </p>
                        <span className="mono-sm muted-text">+91 {addr.mobile}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            selectAddress(addr.id);
                            closeAddressDialog();
                          }}
                          className={isCurrent ? 'keycap-btn btn-accent' : 'keycap-btn btn-dark'}
                        >
                          {isCurrent ? 'Selected' : 'Deliver here'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openAddressDialog('form', addr)}
                          className="keycap-btn btn-paper"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleAddressSave} noValidate className="modal-dialog__body">
                <div className="address-form-grid">
                  <div className="form-field address-form-grid__full">
                    <label htmlFor="addr-name" className="form-label">
                      Full name
                    </label>
                    <input
                      id="addr-name"
                      type="text"
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      onBlur={() => setAddressTouched((p) => ({ ...p, fullName: true }))}
                      aria-invalid={
                        (addressSubmitAttempted || addressTouched.fullName) &&
                        Boolean(addressValidation.errors.fullName)
                      }
                      className={`form-input ${
                        (addressSubmitAttempted || addressTouched.fullName) &&
                        addressValidation.errors.fullName
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {(addressSubmitAttempted || addressTouched.fullName) &&
                      addressValidation.errors.fullName && (
                        <p role="alert" className="inline-error">
                          {addressValidation.errors.fullName}
                        </p>
                      )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="addr-mobile" className="form-label">
                      Mobile number
                    </label>
                    <input
                      id="addr-mobile"
                      type="tel"
                      inputMode="numeric"
                      placeholder="9845000142"
                      value={addressForm.mobile}
                      onChange={(e) => setAddressForm({ ...addressForm, mobile: e.target.value })}
                      onBlur={() => setAddressTouched((p) => ({ ...p, mobile: true }))}
                      aria-invalid={
                        (addressSubmitAttempted || addressTouched.mobile) &&
                        Boolean(addressValidation.errors.mobile)
                      }
                      className={`form-input font-mono ${
                        (addressSubmitAttempted || addressTouched.mobile) &&
                        addressValidation.errors.mobile
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {(addressSubmitAttempted || addressTouched.mobile) &&
                      addressValidation.errors.mobile && (
                        <p role="alert" className="inline-error">
                          {addressValidation.errors.mobile}
                        </p>
                      )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="addr-pin" className="form-label">
                      6-digit PIN code
                    </label>
                    <input
                      id="addr-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="560038"
                      value={addressForm.pinCode}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                        })
                      }
                      onBlur={() => setAddressTouched((p) => ({ ...p, pinCode: true }))}
                      aria-invalid={
                        (addressSubmitAttempted || addressTouched.pinCode) &&
                        Boolean(addressValidation.errors.pinCode)
                      }
                      className={`form-input font-mono tabular-nums ${
                        (addressSubmitAttempted || addressTouched.pinCode) &&
                        addressValidation.errors.pinCode
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {(addressSubmitAttempted || addressTouched.pinCode) &&
                      addressValidation.errors.pinCode && (
                        <p role="alert" className="inline-error">
                          {addressValidation.errors.pinCode}
                        </p>
                      )}
                  </div>

                  <div className="form-field address-form-grid__full">
                    <label htmlFor="addr-line" className="form-label">
                      Address line
                    </label>
                    <input
                      id="addr-line"
                      type="text"
                      placeholder="Building, street, area"
                      value={addressForm.addressLine}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, addressLine: e.target.value })
                      }
                      onBlur={() => setAddressTouched((p) => ({ ...p, addressLine: true }))}
                      aria-invalid={
                        (addressSubmitAttempted || addressTouched.addressLine) &&
                        Boolean(addressValidation.errors.addressLine)
                      }
                      className={`form-input ${
                        (addressSubmitAttempted || addressTouched.addressLine) &&
                        addressValidation.errors.addressLine
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {(addressSubmitAttempted || addressTouched.addressLine) &&
                      addressValidation.errors.addressLine && (
                        <p role="alert" className="inline-error">
                          {addressValidation.errors.addressLine}
                        </p>
                      )}
                  </div>

                  <div className="form-field address-form-grid__full">
                    <label htmlFor="addr-landmark" className="form-label">
                      Apartment / Landmark (optional)
                    </label>
                    <input
                      id="addr-landmark"
                      type="text"
                      placeholder="Near metro station, floor, suite"
                      value={addressForm.landmark}
                      onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="addr-city" className="form-label">
                      City
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      onBlur={() => setAddressTouched((p) => ({ ...p, city: true }))}
                      aria-invalid={
                        (addressSubmitAttempted || addressTouched.city) &&
                        Boolean(addressValidation.errors.city)
                      }
                      className={`form-input ${
                        (addressSubmitAttempted || addressTouched.city) &&
                        addressValidation.errors.city
                          ? 'form-input--error'
                          : ''
                      }`}
                    />
                    {(addressSubmitAttempted || addressTouched.city) &&
                      addressValidation.errors.city && (
                        <p role="alert" className="inline-error">
                          {addressValidation.errors.city}
                        </p>
                      )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="addr-state" className="form-label">
                      State
                    </label>
                    <select
                      id="addr-state"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="form-input"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className="form-hint">
                  Fictional demonstration address only — stored locally in your browser and never
                  sent anywhere.
                </p>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={closeAddressDialog}
                    className="keycap-btn btn-paper"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="keycap-btn-dark btn-accent">
                    Save address
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
