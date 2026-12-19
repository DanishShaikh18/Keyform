import { describe, expect, it } from 'vitest';
import { COUPONS } from '../src/data/coupons.js';
import {
  calculatePricing,
  calculateRawCouponDiscount,
  evaluateAllCoupons,
  evaluateCoupon,
  formatINR,
  getDiscountPercent,
} from '../src/utils/pricing.js';

const REVIEW_DATE = new Date('2026-12-20T12:00:00+05:30');

describe('KEYFORM pricing engine', () => {
  it('returns zero totals and zero delivery fee for an empty bag', () => {
    const result = calculatePricing({ items: [], appliedCouponCode: 'WELCOME100', now: REVIEW_DATE });
    expect(result.isEmpty).toBe(true);
    expect(result.itemCount).toBe(0);
    expect(result.totalMrp).toBe(0);
    expect(result.subtotal).toBe(0);
    expect(result.productDiscount).toBe(0);
    expect(result.couponDiscount).toBe(0);
    expect(result.deliveryFee).toBe(0);
    expect(result.payable).toBe(0);
    expect(result.totalSavings).toBe(0);
    expect(result.isCodEligible).toBe(false);
    expect(result.amountForFreeDelivery).toBe(1000);
  });

  it('calculates quantity totals and product discounts accurately', () => {
    const result = calculatePricing({
      items: [
        { id: 'KF-SW01', price: 1299, mrp: 1599, qty: 2 },
        { id: 'KF-AC04', price: 399, mrp: 499, qty: 1 },
      ],
      now: REVIEW_DATE,
    });
    expect(result.itemCount).toBe(3);
    expect(result.totalMrp).toBe(1599 * 2 + 499);
    expect(result.subtotal).toBe(1299 * 2 + 399);
    expect(result.productDiscount).toBe(700);
    expect(result.deliveryFee).toBe(0);
    expect(result.payable).toBe(2997);
    expect(result.totalSavings).toBe(700);
  });

  it('charges ₹49 delivery at exactly ₹999 subtotal', () => {
    const result = calculatePricing({
      items: [{ id: 'BOUNDARY', price: 999, mrp: 999, qty: 1 }],
      now: REVIEW_DATE,
    });
    expect(result.qualifiesForFreeDelivery).toBe(false);
    expect(result.deliveryFee).toBe(49);
    expect(result.amountForFreeDelivery).toBe(1);
    expect(result.payable).toBe(1048);
  });

  it('grants free delivery at ₹1,000 subtotal', () => {
    const result = calculatePricing({
      items: [{ id: 'BOUNDARY', price: 1000, mrp: 1000, qty: 1 }],
      now: REVIEW_DATE,
    });
    expect(result.qualifiesForFreeDelivery).toBe(true);
    expect(result.deliveryFee).toBe(0);
    expect(result.amountForFreeDelivery).toBe(0);
    expect(result.payable).toBe(1000);
  });

  it('evaluates delivery eligibility using selling-price subtotal before coupons', () => {
    // Subtotal ₹1,000 qualifies for free delivery even though SAVE200 drops payable to ₹800
    const result = calculatePricing({
      items: [{ id: 'ITEM', price: 1000, mrp: 1200, qty: 1 }],
      appliedCouponCode: 'SAVE200',
      now: REVIEW_DATE,
    });
    expect(result.couponDiscount).toBe(200);
    expect(result.deliveryFee).toBe(0);
    expect(result.payable).toBe(800);
  });

  it('applies flat coupons and respects minimum order boundaries', () => {
    expect(evaluateCoupon('WELCOME100', 498, COUPONS, REVIEW_DATE).valid).toBe(false);
    expect(evaluateCoupon('WELCOME100', 498, COUPONS, REVIEW_DATE).amountToUnlock).toBe(1);
    expect(evaluateCoupon('WELCOME100', 499, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 100,
    });

    expect(evaluateCoupon('SAVE200', 998, COUPONS, REVIEW_DATE).valid).toBe(false);
    expect(evaluateCoupon('SAVE200', 999, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 200,
    });

    expect(evaluateCoupon('PRO500', 2998, COUPONS, REVIEW_DATE).valid).toBe(false);
    expect(evaluateCoupon('PRO500', 2999, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 500,
    });
  });

  it('rounds percentage discounts to whole rupees and enforces caps', () => {
    // 15% of 1499 = 224.85 -> 225
    expect(evaluateCoupon('KEY15', 1499, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 225,
    });
    // 15% of 1698 = 254.7 -> 255
    expect(evaluateCoupon('KEY15', 1698, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 255,
    });
    // 15% of 3000 = 450 -> capped at 300
    expect(evaluateCoupon('KEY15', 3000, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 300,
    });

    // 20% of 4999 = 999.8 -> 1000
    expect(evaluateCoupon('MECH20', 4999, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 1000,
    });
    // 20% of 12499 = 2499.8 -> capped at 1000
    expect(evaluateCoupon('MECH20', 12499, COUPONS, REVIEW_DATE)).toMatchObject({
      valid: true,
      discount: 1000,
    });
  });

  it('rejects expired and invalid codes while supporting case-insensitive trimming', () => {
    const expired = evaluateCoupon('FLASH250', 2000, COUPONS, REVIEW_DATE);
    expect(expired.valid).toBe(false);
    expect(expired.status).toBe('expired');

    const invalid = evaluateCoupon('NOTAREALCODE', 2000, COUPONS, REVIEW_DATE);
    expect(invalid.valid).toBe(false);
    expect(invalid.status).toBe('invalid');

    const normalized = evaluateCoupon('  key15  ', 1698, COUPONS, REVIEW_DATE);
    expect(normalized.valid).toBe(true);
    expect(normalized.coupon.code).toBe('KEY15');
    expect(normalized.discount).toBe(255);
  });

  it('identifies the best eligible offer based on actual savings', () => {
    expect(evaluateAllCoupons(1698, COUPONS, REVIEW_DATE).bestOffer.coupon.code).toBe('KEY15');
    expect(evaluateAllCoupons(3000, COUPONS, REVIEW_DATE).bestOffer.coupon.code).toBe('PRO500');
    expect(evaluateAllCoupons(5000, COUPONS, REVIEW_DATE).bestOffer.coupon.code).toBe('MECH20');
    expect(evaluateAllCoupons(399, COUPONS, REVIEW_DATE).bestOffer).toBeNull();
  });

  it('never allows a coupon discount to exceed the eligible subtotal', () => {
    const bigCoupon = {
      code: 'HUGE999',
      type: 'flat',
      value: 999,
      maxDiscount: null,
      minOrder: 100,
      expiryDate: '2027-12-31T23:59:59+05:30',
    };
    expect(calculateRawCouponDiscount(bigCoupon, 400)).toBe(400);
    const result = calculatePricing({
      items: [{ id: 'SMALL', price: 400, mrp: 400, qty: 1 }],
      appliedCouponCode: 'HUGE999',
      coupons: [bigCoupon],
      now: REVIEW_DATE,
    });
    expect(result.couponDiscount).toBe(400);
    expect(result.payable).toBe(49); // ₹0 items + ₹49 delivery fee
  });

  it('determines COD eligibility strictly below ₹5,000 payable', () => {
    const at4999 = calculatePricing({
      items: [{ id: 'TEST1', price: 4999, mrp: 5999, qty: 1 }],
      now: REVIEW_DATE,
    });
    expect(at4999.payable).toBe(4999);
    expect(at4999.isCodEligible).toBe(true);

    const at5000 = calculatePricing({
      items: [{ id: 'TEST2', price: 5000, mrp: 6000, qty: 1 }],
      now: REVIEW_DATE,
    });
    expect(at5000.payable).toBe(5000);
    expect(at5000.isCodEligible).toBe(false);
  });

  it('ignores expired coupons when calculating total payable and savings', () => {
    const result = calculatePricing({
      items: [{ id: 'KF-SW01', price: 1299, mrp: 1599, qty: 1 }],
      appliedCouponCode: 'FLASH250',
      now: REVIEW_DATE,
    });
    expect(result.appliedCoupon).toBeNull();
    expect(result.couponDiscount).toBe(0);
    expect(result.couponEvaluation?.status).toBe('expired');
    expect(result.payable).toBe(1299);
    expect(result.totalSavings).toBe(300);
  });

  it('orders the best eligible offer first in available coupons', () => {
    const evaluated = evaluateAllCoupons(1698, COUPONS, REVIEW_DATE);
    expect(evaluated.available[0].coupon.code).toBe('KEY15');
    expect(evaluated.available[0].isBest).toBe(true);
    expect(evaluated.available[1].isBest).toBe(false);
  });

  it('formats Indian Rupee amounts and calculates discount percentages', () => {
    expect(formatINR(12499)).toBe('₹12,499');
    expect(formatINR(124999)).toBe('₹1,24,999');
    expect(getDiscountPercent(14999, 12499)).toBe(17);
    expect(getDiscountPercent(1000, 1000)).toBe(0);
  });
});
