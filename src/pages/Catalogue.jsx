import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import ProductCard from '../components/ProductCard.jsx';
import VariantPicker from '../components/VariantPicker.jsx';
import {
  CATEGORIES,
  HERO_IMAGE,
  PRICE_RANGES,
  PRODUCTS,
  SORT_OPTIONS,
  getDefaultVariant,
} from '../data/products.js';
import { getDiscountPercent } from '../utils/pricing.js';
import { useShop } from '../context/ShopContext.jsx';

function buildInitialVariants() {
  const map = {};
  for (const product of PRODUCTS) {
    map[product.id] = getDefaultVariant(product);
  }
  return map;
}

export default function Catalogue() {
  const { wishlist, toggleWishlist, addToBag } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category');
  const validInitialCategory =
    initialCategory && CATEGORIES.includes(initialCategory) ? initialCategory : 'All';

  const [category, setCategory] = useState(validInitialCategory);
  const [priceRange, setPriceRange] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [openPickerId, setOpenPickerId] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState(buildInitialVariants);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovering: false });
  const [activePin, setActivePin] = useState(null);
  const [heroScrollOffset, setHeroScrollOffset] = useState(0);

  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleHeroScroll = () => {
      if (window.innerWidth < 768) return;
      setHeroScrollOffset(Math.min(window.scrollY, 520));
    };
    window.addEventListener('scroll', handleHeroScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleHeroScroll);
  }, []);

  const handleHeroMouseMove = (event) => {
    if (window.innerWidth < 768) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    const ry = ((px - 50) / 50) * 6;
    const rx = -((py - 50) / 50) * 5;
    setHeroTilt({ rx, ry, px, py, hovering: true });
  };

  const handleHeroMouseLeave = () => {
    setHeroTilt({ rx: 0, ry: 0, px: 50, py: 50, hovering: false });
    setActivePin(null);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 260);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    }
    if (searchParams.get('focus') === 'search') {
      if (window.innerWidth < 768) {
        setMobileSearchOpen(true);
      } else {
        window.requestAnimationFrame(() => {
          searchInputRef.current?.focus();
          document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
      const next = new URLSearchParams(searchParams);
      next.delete('focus');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const categoryCounts = useMemo(() => {
    const counts = { All: PRODUCTS.length };
    for (const cat of CATEGORIES) {
      if (cat === 'All') continue;
      counts[cat] = PRODUCTS.filter((p) => p.category === cat).length;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let result = PRODUCTS.filter((product) => {
      if (category !== 'All' && product.category !== category) return false;
      if (priceRange === 'under-2000' && product.price >= 2000) return false;
      if (priceRange === '2000-6000' && (product.price < 2000 || product.price > 6000)) return false;
      if (priceRange === 'above-6000' && product.price <= 6000) return false;
      if (q) {
        const haystack = [
          product.id,
          product.brand,
          product.name,
          product.category,
          product.spec,
          product.description,
          ...product.options,
          ...product.colors.map((c) => c.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount-desc') {
      result = [...result].sort(
        (a, b) => getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price)
      );
    }

    return result;
  }, [category, priceRange, searchQuery, sortBy]);

  const activeFilterCount =
    (category !== 'All' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const handleResetFilters = () => {
    setCategory('All');
    setPriceRange('all');
    setSearchQuery('');
    setSortBy('featured');
    if (searchParams.has('category')) {
      const next = new URLSearchParams(searchParams);
      next.delete('category');
      setSearchParams(next, { replace: true });
    }
  };

  const handleSelectColor = (productId, color) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], color },
    }));
  };

  const handleSelectOption = (productId, option) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], option },
    }));
  };

  const handleConfirmAdd = (productId) => {
    const variant = selectedVariants[productId];
    addToBag(productId, variant.color, variant.option, 1);
  };

  const handleFocusDesktopSearch = () => {
    searchInputRef.current?.focus();
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeSheetProduct =
    isMobile && openPickerId ? PRODUCTS.find((p) => p.id === openPickerId) : null;

  return (
    <Layout
      activeCategory={category}
      onSelectCategory={setCategory}
      onFocusSearch={handleFocusDesktopSearch}
      mobileSearchOpen={mobileSearchOpen}
      onToggleMobileSearch={() => setMobileSearchOpen((prev) => !prev)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="container">
        {/* Dramatic Centerpiece Editorial Hero */}
        <section aria-labelledby="hero-heading" className="hero hero--alive">
          <div className="hero__grid-bg" aria-hidden="true" />

          <div className="hero__content">
            <div className="hero__eyebrow">
              <span className="hero__tag">
                <span className="accent-dot accent-dot--pulse" aria-hidden="true" />
                <span className="mono-sm">
                  SERIES 01 // 2026 EDITION<span className="cursor-blink" aria-hidden="true">_</span>
                </span>
              </span>
              <span className="hero__rule" aria-hidden="true" />
              <span className="mono-sm hero__subtag">HARDWARE FOR HUMAN EXPRESSION</span>
            </div>

            <h1 id="hero-heading" className="hero__title hero-reveal">
              Not just a keyboard. An extension of you.
            </h1>

            <p className="hero__lead hero-reveal hero-reveal--delay1">
              Precision-milled 6063 aluminum instruments, custom dye-sublimated PBT keycaps, and
              tactile mechanical switches engineered in small batches for daily craft.
            </p>

            <div className="hero__cta-row hero-reveal hero-reveal--delay2">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="keycap-btn-dark btn-accent hero__cta-btn"
              >
                <span>Explore collection</span>
                <span className="hero__cta-arrow" aria-hidden="true">↓</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCategory('Keyboards');
                  document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="keycap-btn btn-paper hero__cta-btn"
              >
                <span>Shop keyboards</span>
              </button>
            </div>

            <div className="hero__specs hero-reveal hero-reveal--delay3">
              <div className="hero__spec-item">
                <span className="mono-sm hero__spec-label">CHASSIS</span>
                <span className="mono-md tabular-nums">6063-T6 AL</span>
              </div>
              <div className="hero__spec-item">
                <span className="mono-sm hero__spec-label">MOUNTING</span>
                <span className="mono-md tabular-nums">SILICONE GASKET</span>
              </div>
              <div className="hero__spec-item">
                <span className="mono-sm hero__spec-label">TYPING ANGLE</span>
                <span className="mono-md tabular-nums">6.5° / HOT-SWAP</span>
              </div>
            </div>
          </div>

          <div
            className="hero__media hero-reveal hero-reveal--delay2"
            style={{
              transform: isMobile
                ? undefined
                : `translate3d(0, ${heroScrollOffset * -0.06}px, 0) scale(${1 + heroScrollOffset * 0.00018})`,
            }}
          >
            <div
              className="hero-stage"
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              onClick={() => setOpenPickerId('KF-KB01')}
              role="button"
              tabIndex={0}
              aria-label="Configure flagship KEYFORM 75 Tactile keyboard"
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setOpenPickerId('KF-KB01');
                }
              }}
            >
              <figure
                className={`hero-figure hero-figure--showcase ${
                  heroTilt.hovering ? 'hero-figure--tilting' : ''
                }`}
                style={{
                  transform: `perspective(1100px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                  '--spot-x': `${heroTilt.px}%`,
                  '--spot-y': `${heroTilt.py}%`,
                }}
              >
                <div className="hero-figure__frame">
                  <img
                    src={HERO_IMAGE}
                    alt="KEYFORM 75 anodized aluminum mechanical keyboard with cream, carbon, and signal orange keycaps"
                    className="hero-figure__img"
                  />
                  <span className="hero-figure__spotlight" aria-hidden="true" />
                  <span className="corner-bracket corner-bracket--tl" aria-hidden="true" />
                  <span className="corner-bracket corner-bracket--tr" aria-hidden="true" />
                  <span className="corner-bracket corner-bracket--bl" aria-hidden="true" />
                  <span className="corner-bracket corner-bracket--br" aria-hidden="true" />

                  {/* Interactive Hardware Hotspot Pins */}
                  <div
                    className="hero-pin"
                    style={{ top: '28%', left: '67%' }}
                    onMouseEnter={() => setActivePin('encoder')}
                    onMouseLeave={() => setActivePin(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePin((p) => (p === 'encoder' ? null : 'encoder'));
                    }}
                  >
                    <span className="hero-pin__dot" aria-hidden="true">01</span>
                    {activePin === 'encoder' && (
                      <span className="hero-pin__tip mono-sm">KNURLED BRASS DIAL</span>
                    )}
                  </div>

                  <div
                    className="hero-pin"
                    style={{ top: '53%', left: '54%' }}
                    onMouseEnter={() => setActivePin('keycaps')}
                    onMouseLeave={() => setActivePin(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePin((p) => (p === 'keycaps' ? null : 'keycaps'));
                    }}
                  >
                    <span className="hero-pin__dot" aria-hidden="true">02</span>
                    {activePin === 'keycaps' && (
                      <span className="hero-pin__tip mono-sm">1.6MM DYE-SUB PBT</span>
                    )}
                  </div>

                  <div
                    className="hero-pin"
                    style={{ top: '58%', left: '23%' }}
                    onMouseEnter={() => setActivePin('chassis')}
                    onMouseLeave={() => setActivePin(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePin((p) => (p === 'chassis' ? null : 'chassis'));
                    }}
                  >
                    <span className="hero-pin__dot" aria-hidden="true">03</span>
                    {activePin === 'chassis' && (
                      <span className="hero-pin__tip mono-sm">6063-T6 GASKET CASE</span>
                    )}
                  </div>

                  <span className="hero-figure__tag mono-sm">
                    <span className="accent-dot accent-dot--pulse" aria-hidden="true" />
                    FLAGSHIP · CLICK TO CONFIGURE
                  </span>
                </div>

                <figcaption className="hero-figure__caption">
                  <span className="mono-sm">FIG. 01 — KF-75 TACTILE (CREAM / CARBON)</span>
                  <span className="mono-sm tabular-nums" style={{ fontWeight: 600 }}>
                    ₹12,499
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Catalogue Controls */}
        <section id="catalogue" aria-labelledby="catalogue-heading" className="catalogue-controls">
          <div className="catalogue-controls__top">
            <div className="catalogue-heading-group">
              <h2 id="catalogue-heading" className="section-title">
                The collection.
              </h2>
              <span className="mono-md muted-text tabular-nums" aria-live="polite">
                {String(filteredProducts.length).padStart(2, '0')} / {String(PRODUCTS.length).padStart(2, '0')} OBJECTS
              </span>
            </div>

            <div className="controls-bar">
              <form
                role="search"
                onSubmit={(event) => event.preventDefault()}
                className="search-form search-form--desktop"
              >
                <input
                  ref={searchInputRef}
                  id="catalogue-search-desktop"
                  name="search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search hardware catalogue"
                  placeholder="Search SKU, keyboard, switch..."
                  className="search-form__input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="search-form__submit"
                  >
                    <X size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
                <button type="submit" aria-label="Search" className="search-form__submit">
                  <Search size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </form>

              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-controls="filters-panel"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className={`keycap-btn control-btn ${
                  filtersOpen ? 'control-btn--active keycap-btn-active' : ''
                }`}
              >
                <SlidersHorizontal size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="control-badge tabular-nums">{activeFilterCount}</span>
                )}
              </button>

              <div className="keycap-btn sort-box">
                <label htmlFor="catalogue-sort" className="mono-sm muted-text">
                  SORT:
                </label>
                <select
                  id="catalogue-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  aria-label="Sort products"
                  className="sort-box__select"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Category Keycap Controls */}
          <div role="tablist" aria-label="Product categories" className="category-tabs">
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setCategory(cat)}
                  className={`category-key ${
                    isSelected ? 'category-key--active keycap-btn-active' : 'keycap-btn'
                  }`}
                >
                  {isSelected && <span className="category-key__dot" aria-hidden="true" />}
                  <span>{cat}</span>
                  <span className="category-key__count tabular-nums">
                    {String(categoryCounts[cat]).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expandable Filters Panel */}
          {filtersOpen && (
            <div id="filters-panel" className="filters-panel">
              <div className="filters-panel__group">
                <span className="mono-sm muted-text">PRICE RANGE:</span>
                <div className="price-chips" role="group" aria-label="Filter by price range">
                  {PRICE_RANGES.map((range) => {
                    const isSelected = priceRange === range.id;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setPriceRange(range.id)}
                        className={`price-chip ${
                          isSelected ? 'price-chip--active keycap-btn-active' : 'keycap-btn'
                        }`}
                      >
                        {range.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="button" onClick={handleResetFilters} className="text-link-btn">
                Reset all filters
              </button>
            </div>
          )}
        </section>

        {/* Product Grid */}
        <section aria-label="Product catalogue grid" className="catalogue-section">
          {isLoading ? (
            <div className="product-grid" aria-busy="true" aria-label="Loading catalogue">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="skeleton-card">
                  <div className="skeleton-block skeleton-img" />
                  <div className="skeleton-block skeleton-line skeleton-line--short" />
                  <div className="skeleton-block skeleton-line skeleton-line--med" />
                  <div className="skeleton-block skeleton-line" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-box" role="status">
              <span className="mono-md muted-text">NO MATCHING HARDWARE FOUND</span>
              <p className="muted-text">
                Adjust your search query or reset category and price filters to see all{' '}
                {PRODUCTS.length} objects.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="keycap-btn-dark btn-dark"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div
              key={`${category}-${priceRange}-${sortBy}`}
              className={`product-grid ${openPickerId ? 'product-grid--has-open' : ''}`}
            >
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  isWished={wishlist.includes(product.id)}
                  isOpen={openPickerId === product.id}
                  selectedVariant={selectedVariants[product.id] ?? getDefaultVariant(product)}
                  onToggleWishlist={toggleWishlist}
                  onOpenPicker={(id) => setOpenPickerId(id)}
                  onClosePicker={() => setOpenPickerId(null)}
                  onSelectColor={handleSelectColor}
                  onSelectOption={handleSelectOption}
                  onConfirmAdd={handleConfirmAdd}
                  isMobile={isMobile}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Variant Selection Bottom Sheet */}
      {activeSheetProduct && (
        <VariantPicker
          mode="sheet"
          product={activeSheetProduct}
          selectedColor={selectedVariants[activeSheetProduct.id]?.color}
          selectedOption={selectedVariants[activeSheetProduct.id]?.option}
          onSelectColor={(color) => handleSelectColor(activeSheetProduct.id, color)}
          onSelectOption={(option) => handleSelectOption(activeSheetProduct.id, option)}
          onConfirm={() => {
            handleConfirmAdd(activeSheetProduct.id);
            setOpenPickerId(null);
          }}
          onClose={() => setOpenPickerId(null)}
        />
      )}
    </Layout>
  );
}
