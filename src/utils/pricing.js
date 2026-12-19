import { COUPONS, normalizeCouponCode } from '../data/coupons.js';
import { PRODUCT_MAP } from '../data/products.js';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_PAYABLE = 5000;

export function formatINR(amount) {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function getDiscountPercent(mrp, price) {
  if (!Number.isFinite(mrp) || mrp <= 0 || !Number.isFinite(price)) return 0;
  if (price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function isCouponExpired(coupon, now = new Date()) {
  if (!coupon || !coupon.expiryDate) return false;
  const expiryTime = new Date(coupon.expiryDate).getTime();
  const currentTime = now instanceof Date ? now.getTime() : new Date(now).getTime();
  return currentTime > expiryTime;
}

export function calculateRawCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal <= 0) return 0;
  let discount = 0;
  if (coupon.type === 'flat') {
    discount = coupon.value;
  } else if (coupon.type === 'percent') {
    discount = Math.round((subtotal * coupon.value) / 100);
    if (Number.isFinite(coupon.maxDiscount)) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  }
  return Math.min(Math.max(0, Math.round(discount)), Math.max(0, Math.round(subtotal)));
}

export function evaluateCoupon(codeOrCoupon, subtotal, coupons = COUPONS, now = new Date()) {
  const safeSubtotal = Number.isFinite(subtotal) ? Math.max(0, Math.round(subtotal)) : 0;
  const coupon =
    typeof codeOrCoupon === 'string'
      ? coupons.find((c) => normalizeCouponCode(c.code) === normalizeCouponCode(codeOrCoupon))
      : codeOrCoupon;

  const rawCode = typeof codeOrCoupon === 'string' ? normalizeCouponCode(codeOrCoupon) : coupon?.code ?? '';

  if (!rawCode) {
    return {
      valid: false,
      status: 'empty',
      coupon: null,
      discount: 0,
      amountToUnlock: 0,
      reason: 'Enter a promo code to apply.',
    };
  }

  if (!coupon) {
    return {
      valid: false,
      status: 'invalid',
      coupon: null,
      discount: 0,
      amountToUnlock: 0,
      reason: `Code "${rawCode}" is invalid or not recognized. Select an eligible ticket or check spelling.`,
    };
  }

  if (isCouponExpired(coupon, now)) {
    return {
      valid: false,
      status: 'expired',
      coupon,
      discount: 0,
      amountToUnlock: 0,
      reason: `Expired on ${coupon.expiryLabel}`,
    };
  }

  if (safeSubtotal < coupon.minOrder) {
    const amountToUnlock = coupon.minOrder - safeSubtotal;
    return {
      valid: false,
      status: 'min-order',
      coupon,
      discount: 0,
      amountToUnlock,
      reason: `Add ${formatINR(amountToUnlock)} more to unlock (min. ${formatINR(coupon.minOrder)})`,
    };
  }

  const discount = calculateRawCouponDiscount(coupon, safeSubtotal);
  return {
    valid: true,
    status: 'eligible',
    coupon,
    discount,
    amountToUnlock: 0,
    reason: '',
  };
}

export function evaluateAllCoupons(subtotal, coupons = COUPONS, now = new Date()) {
  const evaluated = coupons.map((coupon) => ({
    coupon,
    ...evaluateCoupon(coupon, subtotal, coupons, now),
    potentialSavings: calculateRawCouponDiscount(coupon, subtotal),
  }));

  const available = evaluated.filter((entry) => entry.valid);
  const unavailable = evaluated.filter((entry) => !entry.valid);

  let bestOffer = null;
  for (const entry of available) {
    if (!bestOffer || entry.discount > bestOffer.discount) {
      bestOffer = entry;
    }
  }

  return {
    available: available
      .map((entry) => ({
        ...entry,
        isBest: Boolean(bestOffer && entry.coupon.code === bestOffer.coupon.code),
      }))
      .sort((a, b) => Number(b.isBest) - Number(a.isBest) || b.discount - a.discount),
    unavailable,
    bestOffer,
  };
}

export function resolveBagSubtotal(items, productMap = PRODUCT_MAP) {
  if (!Array.isArray(items) || items.length === 0) {
    return { totalMrp: 0, subtotal: 0, itemCount: 0 };
  }

  let totalMrp = 0;
  let subtotal = 0;
  let itemCount = 0;

  for (const item of items) {
    if (!item) continue;
    const qty = Number.isFinite(item.qty) ? Math.max(0, Math.floor(item.qty)) : 0;
    if (qty <= 0) continue;

    const product = productMap[item.productId ?? item.id] ?? null;
    const unitPrice = Number.isFinite(item.price) ? item.price : product?.price ?? 0;
    const unitMrp = Number.isFinite(item.mrp) ? item.mrp : product?.mrp ?? unitPrice;

    totalMrp += unitMrp * qty;
    subtotal += unitPrice * qty;
    itemCount += qty;
  }

  return {
    totalMrp: Math.round(totalMrp),
    subtotal: Math.round(subtotal),
    itemCount,
  };
}

export function calculatePricing({
  items = [],
  appliedCouponCode = null,
  coupons = COUPONS,
  productMap = PRODUCT_MAP,
  now = new Date(),
} = {}) {
  const { totalMrp, subtotal, itemCount } = resolveBagSubtotal(items, productMap);
  const productDiscount = Math.max(0, totalMrp - subtotal);

  const isEmpty = itemCount === 0 || subtotal === 0;
  const freeDeliveryTarget = FREE_DELIVERY_THRESHOLD + 1;
  const qualifiesForFreeDelivery = !isEmpty && subtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isEmpty ? 0 : qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountForFreeDelivery = isEmpty
    ? freeDeliveryTarget
    : qualifiesForFreeDelivery
      ? 0
      : freeDeliveryTarget - subtotal;

  let couponEvaluation = null;
  let appliedCoupon = null;
  let couponDiscount = 0;

  if (appliedCouponCode) {
    couponEvaluation = evaluateCoupon(appliedCouponCode, subtotal, coupons, now);
    if (!isEmpty && couponEvaluation.valid) {
      appliedCoupon = couponEvaluation.coupon;
      couponDiscount = couponEvaluation.discount;
    }
  }

  const payable = isEmpty ? 0 : Math.max(0, subtotal - couponDiscount + deliveryFee);
  const totalSavings = productDiscount + couponDiscount;
  const isCodEligible = !isEmpty && payable < COD_MAX_PAYABLE;

  return {
    itemCount,
    isEmpty,
    totalMrp,
    subtotal,
    productDiscount,
    couponDiscount,
    appliedCoupon,
    couponEvaluation,
    deliveryFee,
    qualifiesForFreeDelivery,
    amountForFreeDelivery,
    payable,
    totalSavings,
    isCodEligible,
  };
}
