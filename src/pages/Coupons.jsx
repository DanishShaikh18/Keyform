import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check, Copy, Info } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { evaluateAllCoupons, formatINR } from '../utils/pricing.js';
import { useShop } from '../context/ShopContext.jsx';

export default function Coupons() {
  const { pricing, appliedCouponCode, applyCoupon, showToast } = useShop();
  const navigate = useNavigate();

  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  const evaluation = useMemo(() => evaluateAllCoupons(pricing.subtotal), [pricing.subtotal]);

  const handleCopy = async (code) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Clipboard API may be blocked in non-HTTPS contexts
    }
    setCopiedCode(code);
    showToast(`Copied ${code} to clipboard.`);
    window.setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
  };

  const handleApplyCode = (code) => {
    const result = applyCoupon(code);
    if (!result.valid) {
      setManualError(result.reason);
      return;
    }
    setManualError('');
    navigate('/bag');
  };

  const handleManualSubmit = (event) => {
    event.preventDefault();
    const result = applyCoupon(manualCode);
    if (!result.valid) {
      setManualError(result.reason);
      return;
    }
    setManualError('');
    navigate('/bag');
  };

  const renderTicket = (entry) => {
    const { coupon, valid, discount, reason, isBest } = entry;
    const isApplied = appliedCouponCode === coupon.code && valid;

    return (
      <article
        key={coupon.code}
        className={`ticket-card ${isBest ? 'ticket-card--best' : ''} ${
          !valid ? 'ticket-card--locked' : ''
        }`}
      >
        <div>
          {isBest && (
            <div className="ticket-best-banner">
              <span className="mono-sm">BEST ELIGIBLE OFFER</span>
              <span className="mono-sm tabular-nums">SAVE {formatINR(discount)}</span>
            </div>
          )}

          <div className="ticket-stub">
            <div>
              <span className="mono-sm" style={{ display: 'block', opacity: isBest ? 0.9 : 0.7 }}>
                {coupon.serial} // {coupon.subCap}
              </span>
              <span className="ticket-stub__value tabular-nums">{coupon.headline}</span>
            </div>
            <div className="ticket-stub__right">
              {valid ? (
                <span className="ticket-pill tabular-nums">SAVE {formatINR(discount)}</span>
              ) : (
                <span className="ticket-pill ticket-pill--locked">LOCKED</span>
              )}
              <span className="ticket-code-tag">{coupon.code}</span>
            </div>
          </div>

          <div className="ticket-body">
            <h3 className="ticket-body__title">{coupon.title}</h3>
            <p className="ticket-body__desc">{coupon.description}</p>

            {!valid && (
              <div className="ticket-reason">
                <Info
                  size={15}
                  strokeWidth={1.75}
                  style={{ color: 'var(--kf-error)', flexShrink: 0 }}
                  aria-hidden="true"
                />
                <span>{reason}</span>
              </div>
            )}

            <div className="ticket-meta">
              <span className="mono-sm tabular-nums">MIN. {formatINR(coupon.minOrder)}</span>
              <span className="mono-sm">EXP: {coupon.expiryLabel}</span>
            </div>
          </div>
        </div>

        <div className="ticket-footer">
          <div className="ticket-actions">
            <button
              type="button"
              onClick={() => handleCopy(coupon.code)}
              className="keycap-btn btn-paper"
            >
              {copiedCode === coupon.code ? (
                <Check size={15} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{copiedCode === coupon.code ? 'Copied' : 'Copy code'}</span>
            </button>

            <button
              type="button"
              disabled={!valid}
              onClick={() => handleApplyCode(coupon.code)}
              className={`ticket-actions__apply ${
                isBest
                  ? 'keycap-btn-dark btn-accent'
                  : valid
                    ? 'keycap-btn-dark btn-dark'
                    : 'btn-paper'
              }`}
            >
              {isApplied ? 'Applied' : valid ? 'Apply to bag' : 'Unavailable'}
            </button>
          </div>

          <details className="ticket-terms">
            <summary>Terms &amp; conditions</summary>
            <p>{coupon.terms}</p>
          </details>
        </div>
      </article>
    );
  };

  return (
    <Layout>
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
                <span className="mono-sm">03 / OFFERS</span>
              </div>
              <h1 className="page-title">Good things come in codes.</h1>
            </div>

            <span className="mono-md muted-text tabular-nums">
              {String(evaluation.available.length).padStart(2, '0')} ELIGIBLE ·{' '}
              {String(evaluation.unavailable.length).padStart(2, '0')} LOCKED
            </span>
          </div>
        </div>

        <div className="coupons-layout">
          {/* Tickets Grid */}
          <div className="coupons-main-col">
            <section aria-labelledby="available-heading" className="coupons-group">
              <div className="coupons-group__header">
                <div className="coupons-group__title-wrap">
                  <span className="accent-dot" aria-hidden="true" />
                  <h2 id="available-heading" className="coupons-group__title">
                    Available offers
                  </h2>
                </div>
                <span className="mono-sm muted-text tabular-nums">
                  {String(evaluation.available.length).padStart(2, '0')} ACTIVE VOUCHERS
                </span>
              </div>

              {evaluation.available.length === 0 ? (
                <div className="empty-box" style={{ padding: '32px 16px' }}>
                  <span className="mono-md muted-text">NO ELIGIBLE OFFERS FOR THIS SUBTOTAL</span>
                  <p className="muted-text">
                    {pricing.isEmpty
                      ? 'Add items to your bag to unlock promotional codes.'
                      : `Add more items to reach the minimum subtotal required for an offer.`}
                  </p>
                  <Link to="/" className="keycap-btn-dark btn-dark">
                    Browse catalogue
                  </Link>
                </div>
              ) : (
                <div className="ticket-grid">{evaluation.available.map(renderTicket)}</div>
              )}
            </section>

            <section aria-labelledby="unavailable-heading" className="coupons-group">
              <div className="coupons-group__header">
                <div className="coupons-group__title-wrap">
                  <span className="accent-dot accent-dot--muted" aria-hidden="true" />
                  <h2 id="unavailable-heading" className="coupons-group__title">
                    Unavailable offers
                  </h2>
                </div>
                <span className="mono-sm muted-text tabular-nums">
                  {String(evaluation.unavailable.length).padStart(2, '0')} THRESHOLD / EXPIRED
                </span>
              </div>

              <div className="ticket-grid">{evaluation.unavailable.map(renderTicket)}</div>
            </section>
          </div>

          {/* Side Snapshot & Manual Entry */}
          <aside aria-label="Bag subtotal and manual coupon entry" className="coupons-side-col">
            <div className="summary-card">
              <div className="summary-card__header">
                <div>
                  <span className="mono-sm muted-text" style={{ display: 'block' }}>
                    BAG SNAPSHOT // {String(pricing.itemCount).padStart(2, '0')} ITEMS
                  </span>
                  <h2 className="summary-card__title">Current setup</h2>
                </div>
                <span className="accent-dot accent-dot--lg" aria-hidden="true" />
              </div>

              <dl className="summary-lines">
                <div className="summary-line" style={{ alignItems: 'baseline' }}>
                  <dt>Selling-price subtotal</dt>
                  <dd
                    className="font-display tabular-nums"
                    style={{ fontSize: '24px', fontWeight: 600 }}
                  >
                    {formatINR(pricing.subtotal)}
                  </dd>
                </div>
                <div className="summary-line" style={{ alignItems: 'baseline' }}>
                  <dt>Best potential savings</dt>
                  <dd className="text-success tabular-nums" style={{ fontWeight: 600 }}>
                    {evaluation.bestOffer
                      ? `${formatINR(evaluation.bestOffer.discount)} (${evaluation.bestOffer.coupon.code})`
                      : '₹0'}
                  </dd>
                </div>
              </dl>

              {evaluation.bestOffer && (
                <div className="savings-callout">
                  <span className="mono-sm">RECOMMENDED</span>
                  <span className="tabular-nums">
                    {evaluation.bestOffer.coupon.code} saves {formatINR(evaluation.bestOffer.discount)}
                  </span>
                </div>
              )}

              <div
                style={{
                  paddingTop: '16px',
                  borderTop: '1px solid var(--kf-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <label htmlFor="manual-coupon-input" className="mono-sm">
                  ENTER PROMO CODE
                </label>
                <form onSubmit={handleManualSubmit} className="manual-coupon-form">
                  <input
                    id="manual-coupon-input"
                    type="text"
                    value={manualCode}
                    onChange={(event) => {
                      setManualCode(event.target.value);
                      if (manualError) setManualError('');
                    }}
                    placeholder="e.g. KEY15"
                    aria-invalid={manualError ? 'true' : 'false'}
                    aria-describedby={manualError ? 'manual-coupon-error' : undefined}
                    className="manual-coupon-input"
                  />
                  <button type="submit" className="keycap-btn-dark btn-dark">
                    Apply
                  </button>
                </form>

                {manualError && (
                  <div id="manual-coupon-error" role="alert" className="inline-error">
                    <AlertCircle size={15} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                    <p>{manualError}</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
