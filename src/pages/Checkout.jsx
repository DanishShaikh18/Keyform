import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { formatINR } from '../utils/pricing.js';
import { useShop } from '../context/ShopContext.jsx';

export default function Checkout() {
  const { pricing } = useShop();

  return (
    <Layout>
      <div className="container placeholder-page">
        <div className="placeholder-card">
          <span className="mono-sm muted-text">04 / CHECKOUT — PHASE 2</span>
          <h1 className="section-title">Checkout is scheduled for Phase 2.</h1>
          <p className="muted-text">
            Phase 1 covers the product catalogue, persistent shopping bag, wishlist, central pricing
            engine, and coupon experience. Checkout forms, payment selection, and order confirmation
            are intentionally not implemented yet.
          </p>
          {!pricing.isEmpty && (
            <div className="savings-callout">
              <span>Current bag payable</span>
              <span className="tabular-nums" style={{ fontWeight: 600 }}>
                {formatINR(pricing.payable)}
              </span>
            </div>
          )}
          <div className="placeholder-card__actions">
            <Link to="/bag" className="keycap-btn-dark btn-dark">
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Return to bag</span>
            </Link>
            <Link to="/" className="keycap-btn btn-paper">
              Browse catalogue
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
