import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Download, Share2, Truck } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { formatINR } from '../utils/pricing.js';
import {
  buildReceiptHtml,
  buildShareSummary,
  formatOrderTimestamp,
} from '../utils/validation.js';
import { useShop } from '../context/ShopContext.jsx';

export default function Success() {
  const { lastOrder, showToast } = useShop();
  const navigate = useNavigate();
  const [sharedFeedback, setSharedFeedback] = useState('');
  const [keyBounce, setKeyBounce] = useState(false);

  const handlePressEnterKey = () => {
    setKeyBounce(false);
    window.requestAnimationFrame(() => setKeyBounce(true));
    window.setTimeout(() => setKeyBounce(false), 320);
  };

  const handleContinueShopping = () => {
    // Purchased bag and coupon are cleared inside completeOrder(), so an old
    // /success page reached via browser history never wipes a newly built bag.
    navigate('/');
  };

  const handleDownloadReceipt = () => {
    if (!lastOrder) return;
    const html = buildReceiptHtml(lastOrder);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `KEYFORM-Receipt-${lastOrder.orderId}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloaded receipt for ${lastOrder.orderId}.`);
  };

  const handleShareReceipt = async () => {
    if (!lastOrder) return;
    const summary = buildShareSummary(lastOrder);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `KEYFORM Order ${lastOrder.orderId}`,
          text: summary,
        });
        setSharedFeedback('Shared');
        showToast('Order summary shared.');
        return;
      }
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
        setSharedFeedback('Copied');
        showToast('Order summary copied to clipboard.');
        window.setTimeout(() => setSharedFeedback(''), 2200);
        return;
      }
    } catch {
      // Fallback error message below
    }
    showToast('Unable to share or copy in this browser.');
  };

  if (!lastOrder) {
    return (
      <Layout>
        <div className="container placeholder-page">
          <div className="placeholder-card">
            <span className="mono-sm muted-text">05 / ORDER CONFIRMATION</span>
            <h1 className="section-title">No recent order found.</h1>
            <p className="muted-text">
              Complete checkout to view an order confirmation and downloadable receipt.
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

  const addressText = [
    lastOrder.address.addressLine,
    lastOrder.address.landmark,
    `${lastOrder.address.city}, ${lastOrder.address.state} ${lastOrder.address.pinCode}`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Layout>
      <div className="container">
        <div className="success-layout">
          {/* LEFT: Oversized Signal-Orange Enter Keycap + Confirmation Headline */}
          <section aria-labelledby="confirmation-heading" className="success-hero">
            <div className="page-header__eyebrow">
              <span className="accent-dot" aria-hidden="true" />
              <span className="mono-sm">
                05 / {lastOrder.isCod ? 'ORDER CONFIRMED' : 'PAYMENT COMPLETE'}
              </span>
            </div>

            <button
              type="button"
              onClick={handlePressEnterKey}
              aria-label="Press mechanical Enter keycap"
              className={`enter-keycap-housing enter-keycap-interactive ${
                keyBounce ? 'enter-keycap-interactive--pressed' : ''
              }`}
            >
              <div className="enter-keycap-skirt">
                <div className="enter-keycap-cap">
                  <div className="enter-keycap-cap__top">
                    <span className="mono-sm">RETURN</span>
                    <span className="mono-sm">2.25U</span>
                  </div>
                  <div className="enter-keycap-cap__bottom">
                    <span className="enter-keycap-cap__label">ENTER</span>
                    <svg
                      viewBox="0 0 28 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      width="28"
                      height="20"
                      aria-hidden="true"
                    >
                      <path
                        d="M24 3V12H5M5 12L10 7M5 12L10 17"
                        stroke="#171717"
                        strokeWidth="2.5"
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </button>

            <div className="success-copy">
              <h1 id="confirmation-heading" className="page-title">
                You’re all set.
              </h1>
              <p className="success-subhead">
                {lastOrder.isCod ? 'Order confirmed.' : 'Simulated payment successful.'}
              </p>
              <p className="muted-text" style={{ maxWidth: '48ch' }}>
                {lastOrder.isCod
                  ? `Your Cash on Delivery order is confirmed with ${formatINR(lastOrder.payable)} due on delivery. This is a demonstration storefront — no physical dispatch will occur.`
                  : `Your simulated payment of ${formatINR(lastOrder.payable)} succeeded. No real money was charged and no physical dispatch will occur.`}
              </p>
            </div>

            <div className="eta-card">
              <div>
                <span className="mono-sm muted-text" style={{ display: 'block' }}>
                  ESTIMATED DELIVERY
                </span>
                <span className="eta-card__date">{lastOrder.estimatedDelivery}</span>
              </div>
              <Truck size={24} strokeWidth={1.75} aria-hidden="true" />
            </div>

            <div>
              <button
                type="button"
                onClick={handleContinueShopping}
                className="keycap-btn-dark btn-accent"
                style={{ height: '48px', padding: '0 28px' }}
              >
                <span>Continue shopping</span>
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* RIGHT: Industrial Purchase Receipt Panel */}
          <section aria-label="Order receipt" className="receipt-card">
            <div className="receipt-card__header">
              <div>
                <span className="mono-sm muted-text">PURCHASE DOCUMENT // DEMO</span>
                <h2 className="summary-card__title">Order #{lastOrder.orderId}</h2>
                <span className="mono-sm muted-text">
                  {formatOrderTimestamp(lastOrder.createdAt)}
                </span>
              </div>
              <span className={`receipt-status-badge ${lastOrder.isCod ? '' : 'receipt-status-badge--paid'}`}>
                {lastOrder.paymentStatus}
              </span>
            </div>

            <div className="receipt-meta-row">
              <span className="mono-sm muted-text">PAYMENT METHOD</span>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>
                {lastOrder.paymentMethodLabel}
              </span>
            </div>

            <ul className="receipt-items">
              {lastOrder.items.map((item) => (
                <li
                  key={`${item.productId}-${item.color}-${item.option}`}
                  className="receipt-item"
                >
                  <img src={item.image} alt={item.name} className="receipt-item__img" />
                  <div className="receipt-item__info">
                    <span className="mono-sm muted-text">
                      {item.productId} · QTY {item.qty}
                    </span>
                    <strong>{item.name}</strong>
                    <span className="muted-text" style={{ fontSize: '12px' }}>
                      {item.color} · {item.option}
                    </span>
                  </div>
                  <span className="mono-md tabular-nums">
                    {formatINR(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="receipt-totals">
              <div className="summary-line">
                <dt>Total MRP</dt>
                <dd className="tabular-nums">{formatINR(lastOrder.totalMrp)}</dd>
              </div>
              <div className="summary-line">
                <dt>Product discount</dt>
                <dd className="text-success tabular-nums">
                  {lastOrder.productDiscount > 0
                    ? `−${formatINR(lastOrder.productDiscount)}`
                    : formatINR(0)}
                </dd>
              </div>
              {lastOrder.couponDiscount > 0 && (
                <div className="summary-line">
                  <dt>Coupon savings ({lastOrder.couponCode})</dt>
                  <dd className="text-success tabular-nums">
                    −{formatINR(lastOrder.couponDiscount)}
                  </dd>
                </div>
              )}
              <div className="summary-line">
                <dt>Delivery</dt>
                <dd
                  className={`mono-sm tabular-nums ${
                    lastOrder.deliveryFee === 0 ? 'text-success' : ''
                  }`}
                >
                  {lastOrder.deliveryFee === 0 ? 'FREE' : formatINR(lastOrder.deliveryFee)}
                </dd>
              </div>
              <div className="receipt-grand-total">
                <dt>{lastOrder.isCod ? 'Amount due on delivery' : 'Amount paid'}</dt>
                <dd className="tabular-nums">{formatINR(lastOrder.payable)}</dd>
              </div>
            </dl>

            <div className="receipt-delivery">
              <span className="mono-sm muted-text">DELIVERY DETAILS</span>
              <p>
                <strong>{lastOrder.address.fullName}</strong> · +91 {lastOrder.address.mobile}
              </p>
              <p className="muted-text" style={{ fontSize: '13px' }}>
                {addressText}
              </p>
              <span className="mono-sm muted-text">
                {lastOrder.deliverySlot.label} ({lastOrder.deliverySlot.window}) · Est.{' '}
                {lastOrder.estimatedDelivery}
              </span>
            </div>

            <div className="receipt-actions">
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="keycap-btn btn-paper"
              >
                <Download size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Download receipt</span>
              </button>
              <button
                type="button"
                onClick={handleShareReceipt}
                className="keycap-btn btn-paper"
              >
                {sharedFeedback ? (
                  <Check size={15} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Share2 size={15} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{sharedFeedback || 'Share receipt'}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
