import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COD_MAX_PAYABLE, formatINR } from '../utils/pricing.js';

export default function PriceSummary({
  pricing,
  onRemoveCoupon,
  onCheckout,
  checkoutLabel = 'Proceed to checkout',
  showCouponLink = true,
  showCheckoutButton = true,
}) {
  return (
    <div className="summary-card">
      <div className="summary-card__header">
        <div>
          <span className="mono-sm muted-text" style={{ display: 'block' }}>
            INV. 02 // SPEC SHEET
          </span>
          <h2 className="summary-card__title">Order summary</h2>
        </div>
        <span className="accent-dot accent-dot--lg" aria-hidden="true" />
      </div>

      {showCouponLink && (
        <div className="summary-coupon">
          <div className="summary-coupon__top">
            <span className="mono-sm muted-text">PROMO CODE</span>
            <Link to="/coupons" className="text-link-btn">
              {pricing.appliedCoupon ? 'Change coupon' : 'Apply coupon'}
            </Link>
          </div>

          {pricing.appliedCoupon ? (
            <div className="applied-coupon-box">
              <div className="applied-coupon-box__info">
                <span className="accent-dot accent-dot--success" aria-hidden="true" />
                <span className="mono-sm">{pricing.appliedCoupon.code}</span>
                <span className="text-success tabular-nums" style={{ fontSize: '13px', fontWeight: 500 }}>
                  −{formatINR(pricing.couponDiscount)} applied
                </span>
              </div>
              {onRemoveCoupon && (
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  className="text-link-btn"
                  style={{ color: 'var(--kf-muted)', minHeight: '36px' }}
                >
                  Remove
                </button>
              )}
            </div>
          ) : (
            <p className="muted-text" style={{ fontSize: '13px' }}>
              Have a code? View eligible tickets and savings on the coupons page.
            </p>
          )}
        </div>
      )}

      <dl className="summary-lines">
        <div className="summary-line">
          <dt>Total MRP</dt>
          <dd className="tabular-nums">{formatINR(pricing.totalMrp)}</dd>
        </div>
        <div className="summary-line">
          <dt>Product discount</dt>
          <dd className="text-success tabular-nums">
            {pricing.productDiscount > 0 ? `−${formatINR(pricing.productDiscount)}` : formatINR(0)}
          </dd>
        </div>
        {pricing.couponDiscount > 0 && (
          <div className="summary-line">
            <dt>
              Coupon discount
              {pricing.appliedCoupon ? ` (${pricing.appliedCoupon.code})` : ''}
            </dt>
            <dd className="text-success tabular-nums">−{formatINR(pricing.couponDiscount)}</dd>
          </div>
        )}
        <div className="summary-line">
          <dt>Delivery fee</dt>
          <dd
            className={`mono-sm tabular-nums ${
              pricing.deliveryFee === 0 ? 'text-success' : ''
            }`}
          >
            {pricing.isEmpty
              ? formatINR(0)
              : pricing.deliveryFee === 0
                ? 'FREE'
                : formatINR(pricing.deliveryFee)}
          </dd>
        </div>
      </dl>

      {pricing.totalSavings > 0 && (
        <div className="savings-callout">
          <span>Total savings on this order</span>
          <span className="text-success tabular-nums">{formatINR(pricing.totalSavings)}</span>
        </div>
      )}

      <div className="payable-row">
        <div>
          <span className="payable-row__label">Amount payable</span>
          <span className="mono-sm muted-text">INCL. ALL TAXES</span>
        </div>
        <span className="payable-row__amount tabular-nums">{formatINR(pricing.payable)}</span>
      </div>

      {!pricing.isEmpty && (
        <p className="cod-note">
          {pricing.isCodEligible
            ? `Cash on Delivery eligible (payable below ${formatINR(COD_MAX_PAYABLE)}).`
            : `Cash on Delivery unavailable for orders of ${formatINR(COD_MAX_PAYABLE)} or more.`}
        </p>
      )}

      {showCheckoutButton && (
        <button
          type="button"
          onClick={onCheckout}
          disabled={pricing.isEmpty}
          className="keycap-btn-dark btn-accent btn-accent--lg desktop-checkout-btn"
        >
          <span>{checkoutLabel}</span>
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}

      <p className="cod-note">
        Checkout is simulated for this demonstration storefront. No real payment or dispatch occurs.
      </p>
    </div>
  );
}
