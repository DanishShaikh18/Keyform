import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';

export default function Success() {
  return (
    <Layout>
      <div className="container placeholder-page">
        <div className="placeholder-card">
          <span className="mono-sm muted-text">05 / ORDER CONFIRMATION — PHASE 2</span>
          <h1 className="section-title">Order confirmation is scheduled for Phase 2.</h1>
          <p className="muted-text">
            No order has been placed. This route is reserved for the simulated order confirmation
            screen after checkout is built in Phase 2.
          </p>
          <div className="placeholder-card__actions">
            <Link to="/" className="keycap-btn-dark btn-dark">
              Back to catalogue
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
