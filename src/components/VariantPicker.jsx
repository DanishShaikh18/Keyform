import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../utils/pricing.js';

export default function VariantPicker({
  product,
  selectedColor,
  selectedOption,
  onSelectColor,
  onSelectOption,
  onConfirm,
  onClose,
  mode = 'popover',
}) {
  const closeBtnRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (mode === 'sheet' && event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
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
    if (mode === 'sheet') {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (mode === 'sheet') {
        document.body.style.overflow = '';
      }
    };
  }, [mode, onClose]);

  const discountPct = getDiscountPercent(product.mrp, product.price);

  const content = (
    <>
      {mode === 'sheet' && <div className="sheet-handle" aria-hidden="true" />}

      <div className="variant-picker__header">
        <div className="variant-picker__preview">
          <img
            src={product.images[0]}
            alt={`${product.name} preview`}
            className="variant-picker__thumb"
          />
          <div className="variant-picker__info">
            <span className="mono-sm muted-text">{product.id}</span>
            <h3 className="variant-picker__title">{product.name}</h3>
            <span className="variant-picker__selected">
              {selectedColor} · {selectedOption}
            </span>
          </div>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={`Close variant selector for ${product.name}`}
          className="variant-close-btn"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <div className="variant-group" role="group" aria-label="Colour or finish">
        <span className="mono-sm muted-text">COLOUR / FINISH</span>
        <div className="variant-options">
          {product.colors.map((color) => {
            const isSelected = selectedColor === color.name;
            return (
              <button
                key={color.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectColor(color.name)}
                className={`keycap-btn swatch-btn ${isSelected ? 'swatch-btn--active' : ''}`}
              >
                <span
                  className="swatch-chip"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                <span>{color.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="variant-group" role="group" aria-label={product.optionLabel}>
        <span className="mono-sm muted-text">{product.optionLabel}</span>
        <div className="variant-options">
          {product.options.map((option) => {
            const isSelected = selectedOption === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectOption(option)}
                className={`spec-btn ${
                  isSelected ? 'spec-btn--active keycap-btn-active' : 'keycap-btn'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="variant-picker__footer">
        <div className="price-block">
          <span className="price-selling tabular-nums">{formatINR(product.price)}</span>
          <div className="price-row" style={{ gap: '6px' }}>
            <span className="price-mrp tabular-nums">{formatINR(product.mrp)}</span>
            {discountPct > 0 && (
              <span className="price-discount tabular-nums">{discountPct}% OFF</span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onConfirm}
          className="keycap-btn-dark btn-accent"
          style={mode === 'sheet' ? { flex: 1 } : undefined}
        >
          Add to bag
        </button>
      </div>
    </>
  );

  if (mode === 'sheet') {
    return (
      <>
        <div className="sheet-backdrop" aria-hidden="true" onClick={onClose} />
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Configure ${product.name}`}
          className="variant-sheet"
        >
          {content}
        </div>
      </>
    );
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label={`Configure ${product.name}`}
      className="variant-popover popover-shadow"
    >
      {content}
    </div>
  );
}
