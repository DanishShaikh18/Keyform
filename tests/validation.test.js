import { describe, expect, it } from 'vitest';
import { calculatePricing } from '../src/utils/pricing.js';
import {
  DEFAULT_ADDRESSES,
  DEMO_CARD,
  FAIL_UPI_ID,
  buildReceiptHtml,
  createOrderSnapshot,
  detectCardNetwork,
  escapeHtml,
  formatCardNumber,
  formatExpiry,
  passesLuhn,
  validateAddress,
  validateCard,
  validateCvv,
  validateExpiry,
  validateMobile,
  validatePayment,
  validatePinCode,
  validateUpiId,
} from '../src/utils/validation.js';

const NOW = new Date('2026-12-20T12:00:00+05:30');

describe('UPI validation', () => {
  it('accepts valid UPI IDs and flags the mock failure ID', () => {
    expect(validateUpiId('aarav@okicici')).toMatchObject({ valid: true, willFail: false });
    expect(validateUpiId('danish.k-1@ybl')).toMatchObject({ valid: true, willFail: false });
    expect(validateUpiId(FAIL_UPI_ID)).toMatchObject({ valid: true, willFail: true });
    expect(validateUpiId('  FAIL@UPI  ')).toMatchObject({ valid: true, willFail: true });
  });

  it('rejects malformed or empty UPI IDs', () => {
    expect(validateUpiId('').valid).toBe(false);
    expect(validateUpiId('aarav@').valid).toBe(false);
    expect(validateUpiId('@okicici').valid).toBe(false);
    expect(validateUpiId('a@ok').valid).toBe(false);
    expect(validateUpiId('aarav okicici').valid).toBe(false);
  });
});

describe('Card formatting, detection, Luhn, expiry, and CVV validation', () => {
  it('formats card numbers in groups of four and strips non-digits', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    expect(formatCardNumber('4111-abcd-2222-3333-4444')).toBe('4111 2222 3333 4444');
  });

  it('detects Visa, Mastercard, and RuPay prefixes', () => {
    expect(detectCardNetwork('4111 1111 1111 1111')).toBe('Visa');
    expect(detectCardNetwork('5555 5555 5555 4444')).toBe('Mastercard');
    expect(detectCardNetwork('2225 0000 0000 0000')).toBe('Mastercard');
    expect(detectCardNetwork('6074 8400 0000 0000')).toBe('RuPay');
    expect(detectCardNetwork('6521 0000 0000 0000')).toBe('RuPay');
    expect(detectCardNetwork('3782 8224 6310 005')).toBeNull();
  });

  it('validates Luhn checksums accurately', () => {
    expect(passesLuhn(DEMO_CARD.number)).toBe(true);
    expect(passesLuhn('5555 5555 5555 4444')).toBe(true);
    expect(passesLuhn('4111 1111 1111 1112')).toBe(false);
    expect(passesLuhn('4111')).toBe(false);
  });

  it('formats and validates expiry dates including expired and invalid months', () => {
    expect(formatExpiry('0829')).toBe('08/29');
    expect(formatExpiry('12/30')).toBe('12/30');
    expect(validateExpiry('12/26', NOW).valid).toBe(true);
    expect(validateExpiry('01/27', NOW).valid).toBe(true);
    expect(validateExpiry('11/26', NOW).valid).toBe(false);
    expect(validateExpiry('08/24', NOW).valid).toBe(false);
    expect(validateExpiry('13/28', NOW).valid).toBe(false);
    expect(validateExpiry('00/28', NOW).valid).toBe(false);
    expect(validateExpiry('8/28', NOW).valid).toBe(false);
  });

  it('validates 3- and 4-digit CVVs', () => {
    expect(validateCvv('123').valid).toBe(true);
    expect(validateCvv('1234').valid).toBe(true);
    expect(validateCvv('12').valid).toBe(false);
    expect(validateCvv('12a').valid).toBe(false);
    expect(validateCvv('').valid).toBe(false);
  });

  it('validates saved demo card using only CVV and full card when entering new details', () => {
    expect(validateCard({ useSavedCard: true, cvv: '123' }, NOW).valid).toBe(true);
    expect(validateCard({ useSavedCard: true, cvv: '1' }, NOW).valid).toBe(false);
    expect(validateCard({ useSavedCard: false, ...DEMO_CARD }, NOW)).toMatchObject({
      valid: true,
      network: 'Visa',
    });
    expect(
      validateCard(
        {
          useSavedCard: false,
          holderName: '',
          number: '4111 1111 1111 1112',
          expiry: '01/20',
          cvv: '1',
        },
        NOW
      ).valid
    ).toBe(false);
  });
});

describe('Address, mobile, and PIN validation', () => {
  it('validates Indian mobile numbers and strips +91 prefix', () => {
    expect(validateMobile('9845000142')).toMatchObject({ valid: true, normalized: '9845000142' });
    expect(validateMobile('+91 98450 00142')).toMatchObject({
      valid: true,
      normalized: '9845000142',
    });
    expect(validateMobile('5845000142').valid).toBe(false);
    expect(validateMobile('98450').valid).toBe(false);
  });

  it('validates 6-digit Indian PIN codes', () => {
    expect(validatePinCode('560038').valid).toBe(true);
    expect(validatePinCode('060038').valid).toBe(false);
    expect(validatePinCode('56003').valid).toBe(false);
    expect(validatePinCode('56003a').valid).toBe(false);
  });

  it('validates complete address objects and requires mandatory fields', () => {
    expect(validateAddress(DEFAULT_ADDRESSES[0]).valid).toBe(true);
    const invalid = validateAddress({
      fullName: 'A',
      mobile: '123',
      addressLine: 'No',
      city: '',
      state: '',
      pinCode: '123',
    });
    expect(invalid.valid).toBe(false);
    expect(Object.keys(invalid.errors)).toEqual(
      expect.arrayContaining(['fullName', 'mobile', 'addressLine', 'city', 'state', 'pinCode'])
    );
  });
});

describe('Payment method validity & COD boundaries', () => {
  it('validates only the selected payment method fields', () => {
    expect(validatePayment({ method: 'upi', upiId: 'aarav@ybl' }, NOW).valid).toBe(true);
    expect(validatePayment({ method: 'upi', upiId: 'bad' }, NOW).valid).toBe(false);

    expect(
      validatePayment({ method: 'card', upiId: 'bad', card: { useSavedCard: true, cvv: '456' } }, NOW)
        .valid
    ).toBe(true);

    expect(validatePayment({ method: 'netbanking', bank: 'HDFC Bank' }, NOW).valid).toBe(true);
    expect(validatePayment({ method: 'netbanking', bank: '' }, NOW).valid).toBe(false);
  });

  it('enforces COD eligibility strictly below ₹5,000 payable', () => {
    const eligiblePricing = calculatePricing({
      items: [{ id: 'KF-KB04', price: 4999, mrp: 5999, qty: 1 }],
      now: NOW,
    });
    expect(validatePayment({ method: 'cod', isCodEligible: eligiblePricing.isCodEligible }).valid).toBe(
      true
    );

    const ineligiblePricing = calculatePricing({
      items: [{ id: 'HIGH', price: 5000, mrp: 5999, qty: 1 }],
      now: NOW,
    });
    expect(
      validatePayment({ method: 'cod', isCodEligible: ineligiblePricing.isCodEligible }).valid
    ).toBe(false);
  });
});

describe('Order snapshot & receipt escaping', () => {
  it('creates an immutable order snapshot without sensitive payment credentials', () => {
    const bag = [
      {
        product: {
          id: 'KF-SW01',
          name: 'Tactile Orange Switches',
          images: ['/products/prod_switch_tactile.jpg'],
          price: 1299,
          mrp: 1599,
        },
        color: 'Orange Stem',
        option: '36 Switches',
        qty: 1,
      },
    ];
    const pricing = calculatePricing({ items: bag.map((b) => ({ ...b.product, qty: b.qty })), now: NOW });
    const snapshot = createOrderSnapshot({
      bag,
      pricing,
      address: { ...DEFAULT_ADDRESSES[0], fullName: 'Aarav <script>alert(1)</script>' },
      deliverySlotId: 'standard',
      paymentMethod: 'card',
      paymentDetailLabel: 'Visa •••• 1111',
      orderId: 'KF-2026-9999',
      now: NOW,
    });

    // Mutate source bag after snapshot
    bag[0].qty = 5;
    expect(snapshot.items[0].qty).toBe(1);
    expect(JSON.stringify(snapshot)).not.toContain('4111 1111');
    expect(JSON.stringify(snapshot)).not.toContain('cvv');
    expect(snapshot.paymentStatus).toBe('Simulated payment successful');

    // Escapes user-provided strings in generated receipt HTML
    const receipt = buildReceiptHtml(snapshot);
    expect(receipt).not.toContain('<script>alert(1)</script>');
    expect(receipt).toContain(escapeHtml('<script>alert(1)</script>'));
    expect(receipt).toContain('Demonstration Order Notice');
  });

  it('creates COD snapshots marked Due on delivery and escapes receipt fields', () => {
    const bag = [
      {
        product: {
          id: 'KF-AC04',
          name: 'CNC Puller & Brush Kit',
          images: ['/products/prod_puller_kit.jpg'],
          price: 399,
          mrp: 499,
        },
        color: 'Raw Steel',
        option: 'Standard Kit',
        qty: 1,
      },
    ];
    const pricing = calculatePricing({ items: bag.map((b) => ({ ...b.product, qty: b.qty })), now: NOW });
    const snapshot = createOrderSnapshot({
      bag,
      pricing,
      address: { ...DEFAULT_ADDRESSES[0], landmark: '<b>Gate 2</b>' },
      deliverySlotId: 'evening',
      paymentMethod: 'cod',
      orderId: 'KF-2026-8888',
      now: NOW,
    });

    expect(snapshot.isCod).toBe(true);
    expect(snapshot.paymentStatus).toBe('Due on delivery');
    expect(snapshot.deliverySlot.id).toBe('evening');

    const receipt = buildReceiptHtml(snapshot);
    expect(receipt).toContain('Amount due on delivery');
    expect(receipt).not.toContain('<b>Gate 2</b>');
    expect(receipt).toContain('&lt;b&gt;Gate 2&lt;/b&gt;');
  });
});
