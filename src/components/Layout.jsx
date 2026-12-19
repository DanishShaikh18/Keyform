import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCT_MAP, getDefaultVariant } from '../data/products.js';
import { formatINR } from '../utils/pricing.js';
import { useShop } from '../context/ShopContext.jsx';

const NAV_CATEGORIES = [
  { label: 'Collection', category: 'All' },
  { label: 'Keyboards', category: 'Keyboards' },
  { label: 'Keycaps', category: 'Keycaps' },
  { label: 'Accessories', category: 'Accessories' },
];

export default function Layout({
  children,
  activeCategory = 'All',
  onSelectCategory,
  onFocusSearch,
  mobileSearchOpen = false,
  onToggleMobileSearch,
  searchQuery = '',
  onSearchChange,
  hasMobileStickyBar = false,
}) {
  const {
    pricing,
    wishlist,
    toggleWishlist,
    addToBag,
    toast,
    wishlistOpen,
    setWishlistOpen,
  } = useShop();

  const location = useLocation();
  const navigate = useNavigate();
  const isBagPage = location.pathname === '/bag';
  const isCataloguePage = location.pathname === '/';

  const wishlistTriggerRef = useRef(null);
  const wishlistCloseRef = useRef(null);
  const wishlistDrawerRef = useRef(null);
  const mobileSearchInputRef = useRef(null);
  const [wasWishlistOpen, setWasWishlistOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [bagBump, setBagBump] = useState(false);
  const prevBagCountRef = useRef(pricing.itemCount);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (pricing.itemCount !== prevBagCountRef.current) {
      prevBagCountRef.current = pricing.itemCount;
      setBagBump(true);
      const timer = window.setTimeout(() => setBagBump(false), 380);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [pricing.itemCount]);

  // Focus management + Tab trap for wishlist drawer
  useEffect(() => {
    if (wishlistOpen) {
      setWasWishlistOpen(true);
      wishlistCloseRef.current?.focus();
      const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
          setWishlistOpen(false);
          return;
        }
        if (event.key === 'Tab' && wishlistDrawerRef.current) {
          const focusables = wishlistDrawerRef.current.querySelectorAll(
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
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }
    if (wasWishlistOpen) {
      wishlistTriggerRef.current?.focus();
      setWasWishlistOpen(false);
    }
    return undefined;
  }, [wishlistOpen, wasWishlistOpen, setWishlistOpen]);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  const handleNavClick = (category) => {
    if (isCataloguePage && onSelectCategory) {
      onSelectCategory(category);
      const target = document.getElementById('catalogue');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(category === 'All' ? '/' : `/?category=${encodeURIComponent(category)}`);
  };

  const handleSearchBtnClick = () => {
    if (isCataloguePage) {
      if (window.innerWidth < 768 && onToggleMobileSearch) {
        onToggleMobileSearch();
      } else if (onFocusSearch) {
        onFocusSearch();
      }
      return;
    }
    navigate('/?focus=search');
  };

  const wishlistProducts = wishlist.map((id) => PRODUCT_MAP[id]).filter(Boolean);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Announcement Marquee Strip */}
      <div className="announcement-strip" role="region" aria-label="Store announcement">
        <div className="announcement-marquee">
          <div className="announcement-marquee__track">
            <span className="mono-sm">CAT. 01 // FREE DELIVERY ON ORDERS ABOVE ₹999</span>
            <span className="announcement-marquee__dot" aria-hidden="true">■</span>
            <span className="mono-sm">6063-T6 CNC ALUMINUM · GASKET MOUNT · HOT-SWAP PCB</span>
            <span className="announcement-marquee__dot" aria-hidden="true">■</span>
            <span className="mono-sm">USE CODE KEY15 FOR 15% OFF ABOVE ₹1,499</span>
            <span className="announcement-marquee__dot" aria-hidden="true">■</span>
            <span className="mono-sm">CONCEPT HARDWARE CATALOGUE · DEMONSTRATION STOREFRONT</span>
            <span className="announcement-marquee__dot" aria-hidden="true">■</span>
          </div>
          <div className="announcement-marquee__track" aria-hidden="true">
            <span className="mono-sm">CAT. 01 // FREE DELIVERY ON ORDERS ABOVE ₹999</span>
            <span className="announcement-marquee__dot">■</span>
            <span className="mono-sm">6063-T6 CNC ALUMINUM · GASKET MOUNT · HOT-SWAP PCB</span>
            <span className="announcement-marquee__dot">■</span>
            <span className="mono-sm">USE CODE KEY15 FOR 15% OFF ABOVE ₹1,499</span>
            <span className="announcement-marquee__dot">■</span>
            <span className="mono-sm">CONCEPT HARDWARE CATALOGUE · DEMONSTRATION STOREFRONT</span>
            <span className="announcement-marquee__dot">■</span>
          </div>
        </div>
      </div>

      {/* Persistent Header */}
      <header className="site-header">
        <div
          className="scroll-progress-bar"
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
        <div className="container site-header__inner">
          <Link to="/" className="brand-link" aria-label="keyform home">
            <span className="accent-dot accent-dot--lg" aria-hidden="true" />
            <span className="brand-wordmark">keyform®</span>
          </Link>

          <nav aria-label="Primary navigation" className="primary-nav">
            {NAV_CATEGORIES.map((item) => {
              const isActive = isCataloguePage && activeCategory === item.category;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.category)}
                  className={`nav-link ${isActive ? 'nav-link--active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              onClick={handleSearchBtnClick}
              aria-label="Search hardware catalogue"
              aria-expanded={isCataloguePage ? mobileSearchOpen : undefined}
              className="keycap-btn icon-btn"
            >
              <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
              ref={wishlistTriggerRef}
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`View wishlist (${wishlist.length} saved items)`}
              aria-expanded={wishlistOpen}
              className={`keycap-btn icon-btn ${wishlistOpen ? 'icon-btn--active' : ''}`}
            >
              <Heart
                size={18}
                strokeWidth={1.75}
                fill={wishlist.length > 0 ? 'currentColor' : 'none'}
                style={wishlist.length > 0 ? { color: 'var(--kf-accent)' } : undefined}
                aria-hidden="true"
              />
              {wishlist.length > 0 && (
                <span className="badge-count tabular-nums" aria-hidden="true">
                  {wishlist.length}
                </span>
              )}
            </button>

            <Link
              to="/bag"
              aria-current={isBagPage ? 'page' : undefined}
              aria-label={`Shopping bag (${pricing.itemCount} items)`}
              className={`keycap-btn-dark bag-btn ${isBagPage ? 'bag-btn--current' : ''} ${
                bagBump ? 'bag-btn--bump' : ''
              }`}
            >
              <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
              <span className="bag-btn__label">Bag</span>
              <span
                key={pricing.itemCount}
                className={`bag-btn__count tabular-nums ${bagBump ? 'bag-count-tick' : ''}`}
                aria-hidden="true"
              >
                {pricing.itemCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Collapsible Mobile Search Bar */}
        {isCataloguePage && mobileSearchOpen && (
          <div className="mobile-search-bar">
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                const grid = document.getElementById('catalogue');
                grid?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="search-form"
              style={{ width: '100%' }}
            >
              <input
                ref={mobileSearchInputRef}
                id="catalogue-search-mobile"
                name="mobile-search"
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchChange?.(event.target.value)}
                aria-label="Search hardware catalogue"
                placeholder="Search SKU, keyboard, switch..."
                className="search-form__input"
                style={{ width: '100%' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.('')}
                  aria-label="Clear search"
                  className="search-form__submit"
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
              <button type="submit" aria-label="Submit search" className="search-form__submit">
                <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </form>
          </div>
        )}
      </header>

      <main
        id="main-content"
        key={location.pathname}
        className={`app-main page-enter ${hasMobileStickyBar ? 'app-main--with-sticky-bar' : ''}`}
      >
        {children}
      </main>

      {/* Slim Persistent Footer */}
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <span className="site-footer__wordmark">keyform®</span>
            <span className="mono-sm site-footer__meta">HARDWARE FOR HUMAN EXPRESSION</span>
          </div>
          <p className="site-footer__center">Made with ❤️ by Danish Shaikh</p>
          <span className="mono-sm site-footer__meta">DEMO CATALOGUE · © 2026</span>
        </div>
      </footer>

      {/* Wishlist Slide-Over Drawer (no 6th primary page) */}
      {wishlistOpen && (
        <>
          <div
            className="sheet-backdrop"
            aria-hidden="true"
            onClick={() => setWishlistOpen(false)}
          />
          <aside
            ref={wishlistDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Saved wishlist items"
            className="wishlist-drawer"
          >
            <div className="wishlist-drawer__header">
              <div>
                <span className="mono-sm muted-text">SAVED HARDWARE</span>
                <h2 className="summary-card__title">
                  Wishlist ({String(wishlistProducts.length).padStart(2, '0')})
                </h2>
              </div>
              <button
                ref={wishlistCloseRef}
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist"
                className="keycap-btn icon-btn"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="wishlist-drawer__body">
              {wishlistProducts.length === 0 ? (
                <div className="empty-box" style={{ padding: '32px 16px' }}>
                  <Heart size={28} strokeWidth={1.5} className="muted-text" aria-hidden="true" />
                  <span className="mono-md muted-text">NO SAVED OBJECTS YET</span>
                  <p className="muted-text">
                    Tap the heart icon on any keyboard, keycap set, or accessory to keep it here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWishlistOpen(false)}
                    className="keycap-btn-dark btn-dark"
                  >
                    Browse catalogue
                  </button>
                </div>
              ) : (
                wishlistProducts.map((product) => {
                  const defaultVariant = getDefaultVariant(product);
                  return (
                    <article key={product.id} className="wishlist-item">
                      <img
                        src={product.images[0]}
                        alt={`${product.name} — ${product.spec}`}
                        className="wishlist-item__img"
                      />
                      <div className="wishlist-item__content">
                        <span className="mono-sm muted-text">{product.id}</span>
                        <h3 className="product-card__title" style={{ fontSize: '15px' }}>
                          {product.name}
                        </h3>
                        <div className="price-row">
                          <span className="tabular-nums" style={{ fontWeight: 600 }}>
                            {formatINR(product.price)}
                          </span>
                          <span className="price-mrp tabular-nums">{formatINR(product.mrp)}</span>
                        </div>
                        <div className="wishlist-item__actions">
                          <button
                            type="button"
                            onClick={() => {
                              addToBag(product.id, defaultVariant.color, defaultVariant.option, 1);
                            }}
                            className="keycap-btn-dark btn-accent"
                            style={{ flex: 1 }}
                          >
                            Move to bag
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            aria-label={`Remove ${product.name} from wishlist`}
                            className="keycap-btn icon-btn"
                          >
                            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </aside>
        </>
      )}

      {/* Accessible Live Toast Region */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={toast ? 'toast popover-shadow' : 'sr-only'}
      >
        {toast && (
          <>
            <span className="accent-dot" aria-hidden="true" />
            <span>{toast.message}</span>
          </>
        )}
      </div>
    </div>
  );
}
