import { useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../utils/pricing.js';
import VariantPicker from './VariantPicker.jsx';

export default function ProductCard({
  product,
  isWished,
  isOpen,
  selectedVariant,
  onToggleWishlist,
  onOpenPicker,
  onClosePicker,
  onSelectColor,
  onSelectOption,
  onConfirmAdd,
  isMobile,
  index = 0,
}) {
  const [imageIdx, setImageIdx] = useState(0);
  const touchStartXRef = useRef(null);
  const triggerBtnRef = useRef(null);

  const images = product.images?.length ? product.images : [];
  const hasMultipleImages = images.length > 1;
  const discountPct = getDiscountPercent(product.mrp, product.price);
  const activeImage = images[imageIdx] ?? images[0];

  const handleClose = () => {
    onClosePicker();
    window.requestAnimationFrame(() => {
      triggerBtnRef.current?.focus();
    });
  };

  const handleMouseEnter = () => {
    if (hasMultipleImages && !isMobile) {
      setImageIdx(1);
    }
  };

  const handleMouseLeave = () => {
    if (hasMultipleImages && !isMobile) {
      setImageIdx(0);
    }
  };

  const handleTouchStart = (event) => {
    if (!hasMultipleImages) return;
    touchStartXRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (!hasMultipleImages || touchStartXRef.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 30) return;
    setImageIdx((prev) =>
      delta < 0 ? (prev + 1) % images.length : (prev - 1 + images.length) % images.length
    );
  };

  return (
    <article
      className={`product-card ${isOpen ? 'product-card--open' : ''}`}
      style={{ '--stagger-idx': Math.min(index, 11) }}
    >
      <div
        className="product-card__media"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => {
          if (!isOpen) onOpenPicker(product.id);
        }}
      >
        <img
          src={activeImage}
          alt={`${product.name} — ${product.spec}`}
          loading="lazy"
          className="product-card__img"
        />

        {/* Diagonal specular sheen sweep on hover */}
        <span className="product-card__sheen" aria-hidden="true" />

        {/* Technical corner drafting brackets on hover */}
        <span className="corner-bracket corner-bracket--tl" aria-hidden="true" />
        <span className="corner-bracket corner-bracket--tr" aria-hidden="true" />
        <span className="corner-bracket corner-bracket--bl" aria-hidden="true" />
        <span className="corner-bracket corner-bracket--br" aria-hidden="true" />

        {/* Slide-up quick configure strip */}
        <span className="product-card__quick-cta mono-sm" aria-hidden="true">
          CONFIGURE INSTRUMENT →
        </span>

        {hasMultipleImages && (
          <span className="product-card__frame-label tabular-nums">
            {String(imageIdx + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
        )}

        {hasMultipleImages && (
          <div className="product-card__dots">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setImageIdx(idx)}
                aria-label={`Show image ${idx + 1} for ${product.name}`}
                className={`product-card__dot ${
                  idx === imageIdx ? 'product-card__dot--active' : ''
                }`}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={
            isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWished}
          className={`keycap-btn wishlist-btn ${isWished ? 'wishlist-btn--active' : ''}`}
        >
          <Heart
            size={16}
            strokeWidth={1.75}
            fill={isWished ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="product-card__meta">
        <span className="mono-sm muted-text">{product.id}</span>
        <span className="product-card__brand">{product.brand}</span>
      </div>

      <div className="product-card__body">
        <h3 className="product-card__title">{product.name}</h3>
        <p className="product-card__spec">{product.spec}</p>
      </div>

      <div className="product-card__footer">
        <div className="price-block">
          <div className="price-row">
            <span className="price-selling tabular-nums">{formatINR(product.price)}</span>
            <span className="price-mrp tabular-nums">{formatINR(product.mrp)}</span>
          </div>
          {discountPct > 0 && (
            <span className="price-discount tabular-nums">{discountPct}% OFF</span>
          )}
        </div>

        <button
          ref={triggerBtnRef}
          type="button"
          aria-expanded={isOpen}
          onClick={() => (isOpen ? handleClose() : onOpenPicker(product.id))}
          className={`keycap-btn select-add-btn ${
            isOpen ? 'select-add-btn--open keycap-btn-active' : ''
          }`}
        >
          {isOpen ? 'Selecting...' : 'Select & Add'}
        </button>
      </div>

      {isOpen && !isMobile && (
        <VariantPicker
          mode="popover"
          product={product}
          selectedColor={selectedVariant.color}
          selectedOption={selectedVariant.option}
          onSelectColor={(color) => onSelectColor(product.id, color)}
          onSelectOption={(option) => onSelectOption(product.id, option)}
          onConfirm={() => {
            onConfirmAdd(product.id);
            handleClose();
          }}
          onClose={handleClose}
        />
      )}
    </article>
  );
}
