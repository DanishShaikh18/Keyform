import { formatINR } from './pricing.js';

export const FAIL_UPI_ID = 'fail@upi';

export const DEFAULT_ADDRESSES = [
  {
    id: 'addr-default-1',
    fullName: 'Aarav Kulkarni',
    mobile: '9845000142',
    addressLine: '402, Studio Meridian, 14th Main Road',
    landmark: 'Indiranagar, Near Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const DELIVERY_SLOTS = [
  {
    id: 'standard',
    label: 'Standard Courier',
    window: '09:00–20:00',
    daysOffset: 2,
    feeLabel: 'FREE',
  },
  {
    id: 'morning',
    label: 'Morning Window',
    window: '09:00–12:00',
    daysOffset: 2,
    feeLabel: 'FREE',
  },
  {
    id: 'evening',
    label: 'Evening Window',
    window: '18:00–21:00',
    daysOffset: 2,
    feeLabel: 'FREE',
  },
];

export const MOCK_UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', handle: 'okicici', demoId: 'aarav@okicici' },
  { id: 'phonepe', label: 'PhonePe', handle: 'ybl', demoId: 'aarav@ybl' },
  { id: 'paytm', label: 'Paytm', handle: 'paytm', demoId: 'aarav@paytm' },
];

export const QUICK_BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Canara Bank',
];

export const ALL_BANKS = [
  ...QUICK_BANKS,
  'Punjab National Bank',
  'Bank of Baroda',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC FIRST Bank',
  'Federal Bank',
];

export const SAVED_CARD = {
  label: 'Saved Demo Card',
  network: 'Visa',
  last4: '4242',
  holderName: 'Aarav Kulkarni',
  expiry: '08/29',
};

export const DEMO_CARD = {
  holderName: 'Aarav Kulkarni',
  number: '4111 1111 1111 1111',
  expiry: '08/29',
  cvv: '123',
};

export const PAYMENT_METHOD_LABELS = {
  upi: 'UPI (Simulated)',
  card: 'Card (Simulated)',
  netbanking: 'Net Banking (Simulated)',
  cod: 'Cash on Delivery',
};

export function digitsOnly(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function formatCardNumber(value) {
  const digits = digitsOnly(value).slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Mock card network detection using standard prefix rules:
 * - Visa: starts with 4
 * - Mastercard: 51-55 or 2221-2720
 * - RuPay: starts with 60, 65, 81, 82, or 508
 */
export function detectCardNetwork(value) {
  const digits = digitsOnly(value);
  if (!digits) return null;
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'Mastercard';
  }
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  return null;
}

export function passesLuhn(value) {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function validateUpiId(upiId) {
  const cleaned = String(upiId ?? '').trim();
  if (!cleaned) {
    return { valid: false, error: 'Enter a UPI ID (e.g. aarav@okicici) or choose an app above.' };
  }
  const upiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;
  if (!upiPattern.test(cleaned)) {
    return { valid: false, error: 'Enter a valid UPI ID (e.g. aarav@okicici).' };
  }
  return { valid: true, error: '', willFail: cleaned.toLowerCase() === FAIL_UPI_ID };
}

export function validateExpiry(expiry, now = new Date()) {
  const cleaned = String(expiry ?? '').trim();
  const match = /^(\d{2})\/(\d{2})$/.exec(cleaned);
  if (!match) {
    return { valid: false, error: 'Enter expiry as MM/YY.' };
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return { valid: false, error: 'Enter a valid expiry month (01–12).' };
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: 'This test card has expired. Use a future MM/YY date.' };
  }

  return { valid: true, error: '' };
}

export function validateCvv(cvv) {
  const digits = digitsOnly(cvv);
  if (digits.length < 3 || digits.length > 4 || digits !== String(cvv ?? '').trim()) {
    return { valid: false, error: 'Enter a valid 3- or 4-digit CVV.' };
  }
  return { valid: true, error: '' };
}

export function validateCard(card = {}, now = new Date()) {
  const errors = {};
  const cvvResult = validateCvv(card.cvv);
  if (!cvvResult.valid) {
    errors.cvv = cvvResult.error;
  }

  if (card.useSavedCard) {
    return {
      valid: Object.keys(errors).length === 0,
      errors,
      network: SAVED_CARD.network,
    };
  }

  const holder = String(card.holderName ?? '').trim();
  if (holder.length < 2) {
    errors.holderName = 'Enter the cardholder name.';
  }

  const digits = digitsOnly(card.number);
  const network = detectCardNetwork(digits);
  if (digits.length < 13 || digits.length > 19) {
    errors.number = 'Enter a 13–19 digit dummy test card number.';
  } else if (!network) {
    errors.number = 'Use a Visa, Mastercard, or RuPay test card number.';
  } else if (!passesLuhn(digits)) {
    errors.number = 'Card number failed checksum validation. Try "Use demo card".';
  }

  const expiryResult = validateExpiry(card.expiry, now);
  if (!expiryResult.valid) {
    errors.expiry = expiryResult.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    network,
  };
}

export function validateMobile(mobile) {
  let digits = digitsOnly(mobile);
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { valid: false, error: 'Enter a valid 10-digit Indian mobile number.' };
  }
  return { valid: true, error: '', normalized: digits };
}

export function validatePinCode(pinCode) {
  const cleaned = String(pinCode ?? '').trim();
  if (!/^[1-9]\d{5}$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid 6-digit Indian PIN code.' };
  }
  return { valid: true, error: '' };
}

export function validateAddress(address = {}) {
  const errors = {};

  if (!String(address.fullName ?? '').trim() || String(address.fullName).trim().length < 2) {
    errors.fullName = 'Enter the recipient’s full name.';
  }

  const mobileCheck = validateMobile(address.mobile);
  if (!mobileCheck.valid) {
    errors.mobile = mobileCheck.error;
  }

  if (!String(address.addressLine ?? '').trim() || String(address.addressLine).trim().length < 5) {
    errors.addressLine = 'Enter a complete street address or building.';
  }

  if (!String(address.city ?? '').trim() || String(address.city).trim().length < 2) {
    errors.city = 'Enter a city name.';
  }

  if (!String(address.state ?? '').trim() || String(address.state).trim().length < 2) {
    errors.state = 'Select or enter a state.';
  }

  const pinCheck = validatePinCode(address.pinCode);
  if (!pinCheck.valid) {
    errors.pinCode = pinCheck.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePayment(
  { method, upiId = '', card = {}, bank = '', isCodEligible = false } = {},
  now = new Date()
) {
  if (!method) {
    return { valid: false, errors: { method: 'Select a payment method.' } };
  }

  if (method === 'upi') {
    const upiCheck = validateUpiId(upiId);
    return {
      valid: upiCheck.valid,
      errors: upiCheck.valid ? {} : { upiId: upiCheck.error },
    };
  }

  if (method === 'card') {
    const cardCheck = validateCard(card, now);
    return {
      valid: cardCheck.valid,
      errors: cardCheck.errors,
    };
  }

  if (method === 'netbanking') {
    const valid = Boolean(String(bank ?? '').trim());
    return {
      valid,
      errors: valid ? {} : { bank: 'Select a bank to continue.' },
    };
  }

  if (method === 'cod') {
    return {
      valid: Boolean(isCodEligible),
      errors: isCodEligible
        ? {}
        : { cod: 'Cash on Delivery is available only for orders strictly below ₹5,000.' },
    };
  }

  return { valid: false, errors: { method: 'Unsupported payment method.' } };
}

export function getEstimatedDeliveryDate(slotId = 'standard', now = new Date()) {
  const slot = DELIVERY_SLOTS.find((entry) => entry.id === slotId) ?? DELIVERY_SLOTS[0];
  const date = new Date(now);
  date.setDate(date.getDate() + slot.daysOffset);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatOrderTimestamp(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateOrderId(now = new Date()) {
  const year = now.getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `KF-${year}-${suffix}`;
}

export function createOrderSnapshot({
  bag = [],
  pricing,
  address,
  deliverySlotId = 'standard',
  paymentMethod,
  paymentDetailLabel = '',
  orderId,
  now = new Date(),
}) {
  const slot = DELIVERY_SLOTS.find((entry) => entry.id === deliverySlotId) ?? DELIVERY_SLOTS[0];
  const isCod = paymentMethod === 'cod';

  const safeAddress = {
    fullName: String(address.fullName ?? '').trim(),
    mobile: String(address.mobile ?? '').trim(),
    addressLine: String(address.addressLine ?? '').trim(),
    landmark: String(address.landmark ?? '').trim(),
    city: String(address.city ?? '').trim(),
    state: String(address.state ?? '').trim(),
    pinCode: String(address.pinCode ?? '').trim(),
  };

  const items = bag.map((entry) => ({
    productId: entry.product.id,
    name: entry.product.name,
    image: entry.product.images[0],
    color: entry.color,
    option: entry.option,
    qty: entry.qty,
    price: entry.product.price,
    mrp: entry.product.mrp,
  }));

  const methodBase = PAYMENT_METHOD_LABELS[paymentMethod] ?? 'Simulated Payment';
  const paymentMethodLabel = paymentDetailLabel ? `${methodBase} — ${paymentDetailLabel}` : methodBase;

  return {
    orderId: orderId || generateOrderId(now),
    createdAt: now.toISOString(),
    items,
    totalMrp: pricing.totalMrp,
    subtotal: pricing.subtotal,
    productDiscount: pricing.productDiscount,
    couponCode: pricing.appliedCoupon?.code ?? null,
    couponDiscount: pricing.couponDiscount,
    deliveryFee: pricing.deliveryFee,
    payable: pricing.payable,
    totalSavings: pricing.totalSavings,
    paymentMethod,
    paymentMethodLabel,
    paymentStatus: isCod ? 'Due on delivery' : 'Simulated payment successful',
    isCod,
    address: safeAddress,
    deliverySlot: {
      id: slot.id,
      label: slot.label,
      window: slot.window,
    },
    estimatedDelivery: getEstimatedDeliveryDate(slot.id, now),
  };
}

export function simulateMockPayment({ method, upiId = '', delayMs = 1350 }) {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      if (method === 'upi' && String(upiId).trim().toLowerCase() === FAIL_UPI_ID) {
        resolve({
          ok: false,
          error:
            'Simulated UPI payment declined for fail@upi. Your bag is intact — retry or choose another payment method.',
        });
        return;
      }
      resolve({ ok: true });
    }, delayMs);
  });
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildShareSummary(order) {
  if (!order) return '';
  const statusText = order.isCod ? 'Amount due on delivery' : 'Simulated payment successful';
  const itemSummary = order.items
    .map((item) => `${item.name} (${item.color}, ${item.option}) × ${item.qty}`)
    .join('; ');
  return `KEYFORM Order ${order.orderId} — ${formatINR(order.payable)} (${statusText}). Items: ${itemSummary}. Est. delivery: ${order.estimatedDelivery}. Demo order, no real payment collected.`;
}

export function buildReceiptHtml(order) {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #D6D3CA;">
          <strong>${escapeHtml(item.name)}</strong><br/>
          <span style="color:#68665F;font-size:12px;">${escapeHtml(item.productId)} · ${escapeHtml(item.color)} · ${escapeHtml(item.option)}</span>
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #D6D3CA;text-align:center;font-family:monospace;">${escapeHtml(item.qty)}</td>
        <td style="padding:10px 0;border-bottom:1px solid #D6D3CA;text-align:right;font-family:monospace;">${escapeHtml(formatINR(item.price * item.qty))}</td>
      </tr>`
    )
    .join('');

  const amountLabel = order.isCod ? 'Amount due on delivery' : 'Amount paid (simulated)';
  const fullAddress = [
    order.address.addressLine,
    order.address.landmark,
    `${order.address.city}, ${order.address.state} ${order.address.pinCode}`,
  ]
    .filter(Boolean)
    .join(', ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KEYFORM Receipt — ${escapeHtml(order.orderId)}</title>
  <style>
    body { margin: 0; padding: 32px 16px; background: #F2F0E9; color: #171717; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .sheet { max-width: 680px; margin: 0 auto; background: #FAF9F6; border: 1px solid #171717; padding: 32px; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; color: #68665F; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px dashed #D6D3CA; padding-bottom: 16px; margin-bottom: 20px; gap: 16px; }
    .notice { background: #F2F0E9; border: 1px solid #D6D3CA; padding: 10px 12px; font-size: 12px; margin-top: 24px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
    th { text-align: left; border-bottom: 1px solid #171717; padding-bottom: 8px; }
    .totals { margin-top: 12px; border-top: 1px dashed #D6D3CA; padding-top: 12px; }
    .total-row { display: flex; justify-content: space-between; margin: 6px 0; font-size: 14px; }
    .grand-total { display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 2px solid #171717; font-size: 18px; font-weight: 700; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="mono">KEYFORM® // HARDWARE FOR HUMAN EXPRESSION</div>
        <h1 style="margin:6px 0 0;font-size:24px;">Order ${escapeHtml(order.orderId)}</h1>
        <div style="font-size:13px;color:#68665F;margin-top:4px;">${escapeHtml(formatOrderTimestamp(order.createdAt))}</div>
      </div>
      <div style="text-align:right;">
        <div class="mono">STATUS</div>
        <div style="font-weight:600;color:${order.isCod ? '#171717' : '#286344'};margin-top:4px;">${escapeHtml(order.paymentStatus)}</div>
        <div style="font-size:12px;color:#68665F;margin-top:2px;">${escapeHtml(order.paymentMethodLabel)}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="mono">Item</th>
          <th class="mono" style="text-align:center;">Qty</th>
          <th class="mono" style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totals">
      <div class="total-row"><span>Total MRP</span><span>${escapeHtml(formatINR(order.totalMrp))}</span></div>
      <div class="total-row"><span>Product discount</span><span style="color:#286344;">−${escapeHtml(formatINR(order.productDiscount))}</span></div>
      ${order.couponDiscount > 0 ? `<div class="total-row"><span>Coupon (${escapeHtml(order.couponCode || '')})</span><span style="color:#286344;">−${escapeHtml(formatINR(order.couponDiscount))}</span></div>` : ''}
      <div class="total-row"><span>Delivery fee</span><span>${order.deliveryFee === 0 ? 'FREE' : escapeHtml(formatINR(order.deliveryFee))}</span></div>
      <div class="grand-total"><span>${escapeHtml(amountLabel)}</span><span>${escapeHtml(formatINR(order.payable))}</span></div>
    </div>

    <div style="margin-top:20px;border-top:1px dashed #D6D3CA;padding-top:16px;font-size:13px;line-height:1.5;">
      <div class="mono" style="margin-bottom:6px;">Delivery details</div>
      <strong>${escapeHtml(order.address.fullName)}</strong> (${escapeHtml(order.address.mobile)})<br/>
      ${escapeHtml(fullAddress)}<br/>
      <span style="color:#68665F;">${escapeHtml(order.deliverySlot.label)} (${escapeHtml(order.deliverySlot.window)}) · Est. ${escapeHtml(order.estimatedDelivery)}</span>
    </div>

    <div class="notice">
      <strong>Demonstration Order Notice:</strong> This receipt was generated for the KEYFORM demonstration storefront. No real payment was charged, no sensitive card or UPI credentials were stored, and no physical shipment will occur.
    </div>
  </div>
</body>
</html>`;
}
