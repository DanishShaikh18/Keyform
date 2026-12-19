import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Heart,
  Minus,
  Plus,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import PriceSummary from '../components/PriceSummary.jsx';
import { FREE_DELIVERY_THRESHOLD, formatINR } from '../utils/pricing.js';
import { useShop } from '../context/ShopContext.jsx';

export default function Bag() {
  const {
    bag,
    pricing,
    lastRemoved,
    couponNotice,
    updateItemQty,
    updateItemVariant,
    removeFromBag,
    moveToWishlist,
    undoRemove,
    dismissUndo,
    removeCoupon,
    dismissCouponNotice,
  } = useShop();

  const navigate = useNavigate();

  const handleCheckout = () => {
    if (pricing.isEmpty) return;
    navigate('/checkout');
  };

  // Free delivery progress strictly above ₹999 (i.e. target is ₹1,000)
  const target = FREE_DELIVERY_THRESHOLD + 1;
  const filledSegments = pricing.qualifiesForFreeDelivery
    ? 10
    : Math.min(9, Math.floor((pricing.subtotal / target) * 10));

  return (
    <Layout hasMobileStickyBar={!pricing.isEmpty}>
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to collection</span>
          </Link>

          <div className="page-header__row">
            <div className="page-header__titles">
              <div className="page-header__eyebrow">
                <span className="accent-dot" aria-hidden="true" />
                <span className="mono-sm">02 / SHOPPING BAG</span>
              </div>
              <h1 className="page-title">Your setup.</h1>
            </div>

            <span className="mono-md muted-text tabular-nums">
              {String(pricing.itemCount).padStart(2, '0')}{' '}
              {pricing.itemCount === 1 ? 'OBJECT' : 'OBJECTS'} IN BAG
            </span>
          </div>
        </div>

        {/* Automatic Coupon Invalidation Notice */}
        {couponNotice && (
          <div role="alert" className="banner-warning">
            <div className="banner-dark__msg">
              <AlertCircle size={16} strokeWidth={1.75} style={{ color: 'var(--kf-accent)' }} aria-hidden="true" />
              <span>{couponNotice}</span>
            </div>
            <button
              type="button"
              onClick={dismissCouponNotice}
              aria-label="Dismiss coupon notice"
              className="icon-btn"
              style={{ width: '36px', height: '36px', border: 'none', background: 'transparent' }}
            >
              <X size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Undo Removal Banner */}
        {lastRemoved && (
          <div role="status" aria-live="polite" className="banner-dark">
            <div className="banner-dark__msg">
              <span className="accent-dot" aria-hidden="true" />
              <span>
                {lastRemoved.reason === 'wishlist'
                  ? `Moved ${lastRemoved.name} to your wishlist.`
                  : `Removed ${lastRemoved.name} from your setup.`}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={undoRemove}
                className="keycap-btn-dark btn-accent"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={dismissUndo}
                aria-label="Dismiss notification"
                className="icon-btn"
                style={{
                  width: '40px',
                  height: '40px',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--kf-paper)',
                }}
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Active Bag or Empty State */}
        {pricing.isEmpty ? (
          <section aria-label="Empty shopping bag" className="empty-bag">
            <div className="empty-bag__illustration">
              <div className="empty-bag__fig-row">
                <span className="mono-sm muted-text">FIG. 00 — EMPTY CHASSIS</span>
                <span className="mono-sm" style={{ color: 'var(--kf-accent)' }}>
                  00 OBJECTS
                </span>
              </div>
              <svg
                viewBox="0 0 320 140"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                style={{ width: '100%', height: 'auto' }}
              >
                <rect x="12" y="16" width="296" height="108" rx="4" fill="#F2F0E9" stroke="#171717" strokeWidth="2" />
                <rect x="22" y="26" width="276" height="88" rx="2" fill="#FAF9F6" stroke="#D6D3CA" strokeWidth="1.5" />
                <rect x="32" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="58" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="84" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="110" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="136" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="162" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="188" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="214" y="36" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="240" y="36" width="48" height="18" rx="2" stroke="#171717" strokeWidth="1.5" />
                <rect x="32" y="60" width="28" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="66" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="92" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="118" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="144" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="170" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="196" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="222" y="60" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="248" y="60" width="40" height="18" rx="2" fill="#E64D24" stroke="#171717" strokeWidth="1.5" />
                <rect x="32" y="84" width="24" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="62" y="84" width="24" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="92" y="84" width="118" height="18" rx="2" stroke="#171717" strokeWidth="1.5" strokeDasharray="4 3" />
                <rect x="216" y="84" width="22" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="244" y="84" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="268" y="84" width="20" height="18" rx="2" stroke="#D6D3CA" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx="260" cy="69" r="2.5" fill="#171717" />
              </svg>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h2 className="section-title">Your setup is empty.</h2>
              <p className="muted-text">
                Add precision-milled keyboards, dye-sub PBT keycaps, or tactile switches from the
                collection to build your desk setup.
              </p>
            </div>

            <Link to="/" className="keycap-btn-dark btn-accent" style={{ height: '48px', padding: '0 24px' }}>
              <span>Continue shopping</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="bag-layout">
            {/* Left column: delivery meter + item rows */}
            <section aria-label="Shopping bag items" className="bag-items-col">
              {/* Segmented Keycap-Inspired Free Delivery Progress Meter */}
              <div className="delivery-meter-card">
                <div className="delivery-meter-card__top">
                  <div className="delivery-meter-card__msg">
                    <Truck size={18} strokeWidth={1.75} aria-hidden="true" />
                    <p>
                      {pricing.qualifiesForFreeDelivery
                        ? `Free delivery unlocked — order qualifies above ${formatINR(FREE_DELIVERY_THRESHOLD)}`
                        : `Add ${formatINR(pricing.amountForFreeDelivery)} more to unlock free delivery (above ${formatINR(FREE_DELIVERY_THRESHOLD)})`}
                    </p>
                  </div>
                  <span
                    className={`mono-sm tabular-nums ${
                      pricing.qualifiesForFreeDelivery ? 'text-success' : 'muted-text'
                    }`}
                  >
                    {pricing.qualifiesForFreeDelivery
                      ? `${formatINR(pricing.subtotal)} · FREE UNLOCKED`
                      : `${formatINR(pricing.subtotal)} / ${formatINR(target)}`}
                  </span>
                </div>

                <div
                  className="delivery-segments"
                  role="progressbar"
                  aria-label="Free delivery progress"
                  aria-valuemin={0}
                  aria-valuemax={target}
                  aria-valuenow={Math.min(pricing.subtotal, target)}
                >
                  {Array.from({ length: 10 }, (_, idx) => {
                    const isFilled = idx < filledSegments;
                    const cls = pricing.qualifiesForFreeDelivery
                      ? 'delivery-segment delivery-segment--unlocked'
                      : isFilled
                        ? 'delivery-segment delivery-segment--filled'
                        : 'delivery-segment';
                    return <div key={idx} className={cls} aria-hidden="true" />;
                  })}
                </div>
              </div>

              {/* Bag Rows */}
              <div className="bag-list">
                {bag.map((item) => {
                  const { product } = item;
                  const linePrice = product.price * item.qty;
                  const lineMrp = product.mrp * item.qty;

                  return (
                    <article key={item.key} className="bag-row">
                      <div className="bag-row__img-wrap">
                        <img
                          src={product.images[0]}
                          alt={`${product.name} — ${product.spec}`}
                          className="bag-row__img"
                        />
                      </div>

                      <div className="bag-row__body">
                        <div className="bag-row__top">
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div className="bag-row__sku">
                              <span className="mono-sm">{product.id}</span>
                              <span aria-hidden="true">·</span>
                              <span style={{ fontSize: '13px', fontWeight: 500 }}>
                                {product.brand}
                              </span>
                            </div>
                            <h2 className="bag-row__title">{product.name}</h2>
                            <p className="bag-row__spec">{product.spec}</p>
                          </div>

                          <div className="price-row" style={{ alignItems: 'baseline' }}>
                            <span className="price-selling tabular-nums">
                              {formatINR(linePrice)}
                            </span>
                            <span className="price-mrp tabular-nums">{formatINR(lineMrp)}</span>
                          </div>
                        </div>

                        <div className="bag-row__controls">
                          <div className="bag-row__selectors">
                            <label className="variant-select-wrap">
                              <span className="mono-sm muted-text sr-only">Colour</span>
                              <select
                                id={`bag-color-${item.product.id}`}
                                name={`bag-color-${item.product.id}`}
                                value={item.color}
                                onChange={(event) =>
                                  updateItemVariant(item.key, { color: event.target.value })
                                }
                                aria-label={`Colour for ${product.name}`}
                                className="variant-select"
                              >
                                {product.colors.map((c) => (
                                  <option key={c.name} value={c.name}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label className="variant-select-wrap">
                              <span className="mono-sm muted-text sr-only">{product.optionLabel}</span>
                              <select
                                id={`bag-option-${item.product.id}`}
                                name={`bag-option-${item.product.id}`}
                                value={item.option}
                                onChange={(event) =>
                                  updateItemVariant(item.key, { option: event.target.value })
                                }
                                aria-label={`${product.optionLabel} for ${product.name}`}
                                className="variant-select"
                              >
                                {product.options.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <div
                              className="qty-stepper"
                              role="group"
                              aria-label={`Quantity for ${product.name}`}
                            >
                              <button
                                type="button"
                                onClick={() => updateItemQty(item.key, item.qty - 1)}
                                disabled={item.qty <= 1}
                                aria-label={`Decrease quantity of ${product.name}`}
                                className="qty-stepper__btn"
                              >
                                <Minus size={15} strokeWidth={1.75} aria-hidden="true" />
                              </button>
                              <span className="qty-stepper__val tabular-nums" aria-live="polite">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateItemQty(item.key, item.qty + 1)}
                                aria-label={`Increase quantity of ${product.name}`}
                                className="qty-stepper__btn"
                              >
                                <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="bag-row__actions">
                            <button
                              type="button"
                              onClick={() => moveToWishlist(item.key)}
                              className="row-action-btn"
                            >
                              <Heart size={15} strokeWidth={1.75} aria-hidden="true" />
                              <span>Move to wishlist</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromBag(item.key)}
                              className="row-action-btn row-action-btn--danger"
                            >
                              <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Right column: Sticky Order Summary */}
            <aside aria-label="Order summary" className="bag-summary-col">
              <PriceSummary
                pricing={pricing}
                onRemoveCoupon={removeCoupon}
                onCheckout={handleCheckout}
              />
            </aside>
          </div>
        )}
      </div>

      {/* Compact Sticky Mobile Checkout Bar */}
      {!pricing.isEmpty && (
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
            onClick={handleCheckout}
            className="keycap-btn-dark btn-accent"
            style={{ flex: 1, height: '48px' }}
          >
            <span>Checkout</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}
    </Layout>
  );
}
