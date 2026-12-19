import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { COUPONS, normalizeCouponCode } from '../data/coupons.js';
import { PRODUCT_MAP, getDefaultVariant } from '../data/products.js';
import { calculatePricing, evaluateCoupon, formatINR } from '../utils/pricing.js';
import { DEFAULT_ADDRESSES, validateAddress } from '../utils/validation.js';

const STORAGE_KEY = 'keyform_shop_state_v1';
const ADDRESSES_KEY = 'keyform_addresses_v1';
const LAST_ORDER_KEY = 'keyform_last_order_v1';
const LAST_METHOD_KEY = 'keyform_last_payment_method_v1';
const ALLOWED_METHODS = new Set(['upi', 'card', 'netbanking', 'cod']);

const EMPTY_STATE = {
  bag: [],
  wishlist: [],
  appliedCouponCode: null,
};

function sanitizeBagItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const productId = typeof raw.productId === 'string' ? raw.productId : null;
  const product = productId ? PRODUCT_MAP[productId] : null;
  if (!product) return null;

  const qty = Number.isFinite(raw.qty) ? Math.floor(raw.qty) : 0;
  if (qty <= 0) return null;

  const fallback = getDefaultVariant(product);
  const validColor = product.colors.some((c) => c.name === raw.color) ? raw.color : fallback.color;
  const validOption = product.options.includes(raw.option) ? raw.option : fallback.option;

  return {
    productId,
    color: validColor,
    option: validOption,
    qty: Math.min(qty, 99),
  };
}

function mergeBagItems(items) {
  const merged = [];
  for (const item of items) {
    const existing = merged.find(
      (entry) =>
        entry.productId === item.productId &&
        entry.color === item.color &&
        entry.option === item.option
    );
    if (existing) {
      existing.qty = Math.min(existing.qty + item.qty, 99);
    } else {
      merged.push({ ...item });
    }
  }
  return merged;
}

function loadPersistedState() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return EMPTY_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return EMPTY_STATE;

    const bag = Array.isArray(parsed.bag)
      ? mergeBagItems(parsed.bag.map(sanitizeBagItem).filter(Boolean))
      : [];

    const wishlist = Array.isArray(parsed.wishlist)
      ? Array.from(new Set(parsed.wishlist.filter((id) => typeof id === 'string' && Boolean(PRODUCT_MAP[id]))))
      : [];

    const rawCoupon =
      typeof parsed.appliedCouponCode === 'string' ? normalizeCouponCode(parsed.appliedCouponCode) : null;
    const couponExists = rawCoupon ? COUPONS.some((c) => c.code === rawCoupon) : false;

    const pricingCheck = calculatePricing({ items: bag, appliedCouponCode: couponExists ? rawCoupon : null });
    const appliedCouponCode = pricingCheck.appliedCoupon ? pricingCheck.appliedCoupon.code : null;

    return {
      bag,
      wishlist,
      appliedCouponCode,
    };
  } catch {
    return EMPTY_STATE;
  }
}

function loadPersistedAddresses() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { addresses: DEFAULT_ADDRESSES, selectedAddressId: DEFAULT_ADDRESSES[0].id };
  }
  try {
    const raw = window.localStorage.getItem(ADDRESSES_KEY);
    if (!raw) {
      return { addresses: DEFAULT_ADDRESSES, selectedAddressId: DEFAULT_ADDRESSES[0].id };
    }
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.addresses)
      ? parsed.addresses.filter((addr) => addr && addr.id && validateAddress(addr).valid)
      : [];
    if (list.length === 0) {
      return { addresses: DEFAULT_ADDRESSES, selectedAddressId: DEFAULT_ADDRESSES[0].id };
    }
    const selectedExists = list.some((addr) => addr.id === parsed.selectedAddressId);
    return {
      addresses: list,
      selectedAddressId: selectedExists ? parsed.selectedAddressId : list[0].id,
    };
  } catch {
    return { addresses: DEFAULT_ADDRESSES, selectedAddressId: DEFAULT_ADDRESSES[0].id };
  }
}

function loadLastOrder() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.orderId || !Array.isArray(parsed.items)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function loadLastPaymentMethod() {
  if (typeof window === 'undefined' || !window.localStorage) return 'upi';
  try {
    const raw = window.localStorage.getItem(LAST_METHOD_KEY);
    return raw && ALLOWED_METHODS.has(raw) ? raw : 'upi';
  } catch {
    return 'upi';
  }
}

function getItemKey(item) {
  return `${item.productId}::${item.color}::${item.option}`;
}

function shopReducer(state, action) {
  switch (action.type) {
    case 'ADD_TO_BAG': {
      const sanitized = sanitizeBagItem({
        productId: action.productId,
        color: action.color,
        option: action.option,
        qty: action.qty ?? 1,
      });
      if (!sanitized) return state;
      return {
        ...state,
        bag: mergeBagItems([...state.bag, sanitized]),
      };
    }

    case 'UPDATE_QTY': {
      const { itemKey, qty } = action;
      const nextQty = Math.floor(qty);
      if (nextQty <= 0) {
        return {
          ...state,
          bag: state.bag.filter((item) => getItemKey(item) !== itemKey),
        };
      }
      return {
        ...state,
        bag: state.bag.map((item) =>
          getItemKey(item) === itemKey ? { ...item, qty: Math.min(nextQty, 99) } : item
        ),
      };
    }

    case 'UPDATE_VARIANT': {
      const { itemKey, color, option } = action;
      const updated = state.bag.map((item) => {
        if (getItemKey(item) !== itemKey) return item;
        const product = PRODUCT_MAP[item.productId];
        if (!product) return item;
        const nextColor = color && product.colors.some((c) => c.name === color) ? color : item.color;
        const nextOption = option && product.options.includes(option) ? option : item.option;
        return { ...item, color: nextColor, option: nextOption };
      });
      return {
        ...state,
        bag: mergeBagItems(updated),
      };
    }

    case 'REMOVE_ITEM': {
      return {
        ...state,
        bag: state.bag.filter((item) => getItemKey(item) !== action.itemKey),
      };
    }

    case 'RESTORE_ITEM': {
      const { item, index } = action;
      const sanitized = sanitizeBagItem(item);
      if (!sanitized) return state;
      const existingIdx = state.bag.findIndex(
        (entry) =>
          entry.productId === sanitized.productId &&
          entry.color === sanitized.color &&
          entry.option === sanitized.option
      );
      if (existingIdx !== -1) {
        return {
          ...state,
          bag: state.bag.map((entry, idx) =>
            idx === existingIdx ? { ...entry, qty: Math.min(entry.qty + sanitized.qty, 99) } : entry
          ),
        };
      }
      const next = [...state.bag];
      const insertAt = Number.isInteger(index) ? Math.min(Math.max(0, index), next.length) : next.length;
      next.splice(insertAt, 0, sanitized);
      return { ...state, bag: next };
    }

    case 'CLEAR_BAG': {
      return {
        ...state,
        bag: [],
        appliedCouponCode: null,
      };
    }

    case 'TOGGLE_WISHLIST': {
      const { productId } = action;
      if (!PRODUCT_MAP[productId]) return state;
      const exists = state.wishlist.includes(productId);
      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter((id) => id !== productId)
          : [...state.wishlist, productId],
      };
    }

    case 'ADD_WISHLIST': {
      const { productId } = action;
      if (!PRODUCT_MAP[productId] || state.wishlist.includes(productId)) return state;
      return {
        ...state,
        wishlist: [...state.wishlist, productId],
      };
    }

    case 'APPLY_COUPON': {
      return {
        ...state,
        appliedCouponCode: action.code ? normalizeCouponCode(action.code) : null,
      };
    }

    case 'REMOVE_COUPON': {
      return {
        ...state,
        appliedCouponCode: null,
      };
    }

    default:
      return state;
  }
}

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [state, dispatch] = useReducer(shopReducer, undefined, loadPersistedState);
  const [addressState, setAddressState] = useState(loadPersistedAddresses);
  const [lastOrder, setLastOrder] = useState(loadLastOrder);
  const [lastPaymentMethod, setLastPaymentMethod] = useState(loadLastPaymentMethod);
  const [lastRemoved, setLastRemoved] = useState(null);
  const [couponNotice, setCouponNotice] = useState(null);
  const [toast, setToast] = useState(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast({ message, id: Date.now() });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist only minimal raw shopping state (no calculated totals)
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bag: state.bag,
          wishlist: state.wishlist,
          appliedCouponCode: state.appliedCouponCode,
        })
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state.bag, state.wishlist, state.appliedCouponCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(addressState));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [addressState]);

  useEffect(() => {
    try {
      if (lastOrder) {
        window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(lastOrder));
      } else {
        window.localStorage.removeItem(LAST_ORDER_KEY);
      }
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [lastOrder]);

  const pricing = useMemo(
    () =>
      calculatePricing({
        items: state.bag,
        appliedCouponCode: state.appliedCouponCode,
      }),
    [state.bag, state.appliedCouponCode]
  );

  // Automatically invalidate applied coupon when bag changes make it ineligible
  useEffect(() => {
    if (!state.appliedCouponCode) return;
    const evaluation = evaluateCoupon(state.appliedCouponCode, pricing.subtotal);
    if (pricing.isEmpty || !evaluation.valid) {
      const removedCode = state.appliedCouponCode;
      const reason = pricing.isEmpty
        ? `Coupon ${removedCode} was removed because your bag is empty.`
        : `Coupon ${removedCode} was removed: ${evaluation.reason}.`;
      dispatch({ type: 'REMOVE_COUPON' });
      setCouponNotice(reason);
      showToast(reason);
    }
  }, [state.appliedCouponCode, pricing.isEmpty, pricing.subtotal, showToast]);

  const addToBag = useCallback(
    (productId, color, option, qty = 1) => {
      const product = PRODUCT_MAP[productId];
      if (!product) return;
      const fallback = getDefaultVariant(product);
      const chosenColor = color || fallback.color;
      const chosenOption = option || fallback.option;
      dispatch({ type: 'ADD_TO_BAG', productId, color: chosenColor, option: chosenOption, qty });
      setCouponNotice(null);
      showToast(`Added ${product.name} (${chosenColor}, ${chosenOption}) to bag.`);
    },
    [showToast]
  );

  const updateItemQty = useCallback((itemKey, qty) => {
    dispatch({ type: 'UPDATE_QTY', itemKey, qty });
  }, []);

  const updateItemVariant = useCallback(
    (itemKey, changes) => {
      dispatch({ type: 'UPDATE_VARIANT', itemKey, ...changes });
      showToast('Updated item configuration.');
    },
    [showToast]
  );

  const removeFromBag = useCallback(
    (itemKey) => {
      const index = state.bag.findIndex((item) => getItemKey(item) === itemKey);
      if (index === -1) return;
      const item = state.bag[index];
      const product = PRODUCT_MAP[item.productId];
      setLastRemoved({ item, index, reason: 'removed', name: product?.name ?? 'Item' });
      dispatch({ type: 'REMOVE_ITEM', itemKey });
      showToast(`Removed ${product?.name ?? 'item'} from your setup.`);
    },
    [state.bag, showToast]
  );

  const moveToWishlist = useCallback(
    (itemKey) => {
      const index = state.bag.findIndex((item) => getItemKey(item) === itemKey);
      if (index === -1) return;
      const item = state.bag[index];
      const product = PRODUCT_MAP[item.productId];
      setLastRemoved({ item, index, reason: 'wishlist', name: product?.name ?? 'Item' });
      dispatch({ type: 'ADD_WISHLIST', productId: item.productId });
      dispatch({ type: 'REMOVE_ITEM', itemKey });
      showToast(`Moved ${product?.name ?? 'item'} to your wishlist.`);
    },
    [state.bag, showToast]
  );

  const undoRemove = useCallback(() => {
    if (!lastRemoved) return;
    dispatch({ type: 'RESTORE_ITEM', item: lastRemoved.item, index: lastRemoved.index });
    showToast(`Restored ${lastRemoved.name} to your bag.`);
    setLastRemoved(null);
  }, [lastRemoved, showToast]);

  const dismissUndo = useCallback(() => {
    setLastRemoved(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId) => {
      const product = PRODUCT_MAP[productId];
      if (!product) return;
      const exists = state.wishlist.includes(productId);
      dispatch({ type: 'TOGGLE_WISHLIST', productId });
      showToast(exists ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist.`);
    },
    [state.wishlist, showToast]
  );

  const applyCoupon = useCallback(
    (code) => {
      const evaluation = evaluateCoupon(code, pricing.subtotal);
      if (!evaluation.valid) {
        return evaluation;
      }
      dispatch({ type: 'APPLY_COUPON', code: evaluation.coupon.code });
      setCouponNotice(null);
      showToast(`Applied ${evaluation.coupon.code} — saving ${formatINR(evaluation.discount)}.`);
      return evaluation;
    },
    [pricing.subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    if (!state.appliedCouponCode) return;
    const code = state.appliedCouponCode;
    dispatch({ type: 'REMOVE_COUPON' });
    setCouponNotice(null);
    showToast(`Removed coupon ${code}.`);
  }, [state.appliedCouponCode, showToast]);

  const dismissCouponNotice = useCallback(() => {
    setCouponNotice(null);
  }, []);

  const selectAddress = useCallback((addressId) => {
    setAddressState((prev) =>
      prev.addresses.some((addr) => addr.id === addressId)
        ? { ...prev, selectedAddressId: addressId }
        : prev
    );
  }, []);

  const saveAddress = useCallback(
    (addressData) => {
      const clean = {
        id: addressData.id || `addr-${Date.now()}`,
        fullName: String(addressData.fullName ?? '').trim(),
        mobile: String(addressData.mobile ?? '').trim(),
        addressLine: String(addressData.addressLine ?? '').trim(),
        landmark: String(addressData.landmark ?? '').trim(),
        city: String(addressData.city ?? '').trim(),
        state: String(addressData.state ?? '').trim(),
        pinCode: String(addressData.pinCode ?? '').trim(),
      };

      setAddressState((prev) => {
        const exists = prev.addresses.some((addr) => addr.id === clean.id);
        const addresses = exists
          ? prev.addresses.map((addr) => (addr.id === clean.id ? clean : addr))
          : [...prev.addresses, clean];
        return {
          addresses,
          selectedAddressId: clean.id,
        };
      });
      showToast(addressData.id ? 'Updated delivery address.' : 'Added new delivery address.');
      return clean;
    },
    [showToast]
  );

  const completeOrder = useCallback((snapshot, { rememberMethod = true, method } = {}) => {
    setLastOrder(snapshot);
    setLastRemoved(null);
    setCouponNotice(null);

    try {
      if (rememberMethod && method && ALLOWED_METHODS.has(method)) {
        setLastPaymentMethod(method);
        window.localStorage.setItem(LAST_METHOD_KEY, method);
      } else if (!rememberMethod) {
        setLastPaymentMethod('upi');
        window.localStorage.removeItem(LAST_METHOD_KEY);
      }
    } catch {
      // Ignore storage errors cleanly
    }

    dispatch({ type: 'CLEAR_BAG' });
  }, []);

  const clearBagAndCoupon = useCallback(() => {
    setLastRemoved(null);
    setCouponNotice(null);
    dispatch({ type: 'CLEAR_BAG' });
  }, []);

  const detailedBag = useMemo(
    () =>
      state.bag
        .map((item) => {
          const product = PRODUCT_MAP[item.productId];
          if (!product) return null;
          return {
            ...item,
            key: getItemKey(item),
            product,
          };
        })
        .filter(Boolean),
    [state.bag]
  );

  const selectedAddress = useMemo(
    () =>
      addressState.addresses.find((addr) => addr.id === addressState.selectedAddressId) ??
      addressState.addresses[0] ??
      null,
    [addressState]
  );

  const value = useMemo(
    () => ({
      bag: detailedBag,
      wishlist: state.wishlist,
      appliedCouponCode: state.appliedCouponCode,
      pricing,
      addresses: addressState.addresses,
      selectedAddress,
      lastOrder,
      lastPaymentMethod,
      lastRemoved,
      couponNotice,
      toast,
      wishlistOpen,
      setWishlistOpen,
      addToBag,
      updateItemQty,
      updateItemVariant,
      removeFromBag,
      moveToWishlist,
      undoRemove,
      dismissUndo,
      toggleWishlist,
      applyCoupon,
      removeCoupon,
      dismissCouponNotice,
      selectAddress,
      saveAddress,
      completeOrder,
      clearBagAndCoupon,
      showToast,
    }),
    [
      detailedBag,
      state.wishlist,
      state.appliedCouponCode,
      pricing,
      addressState.addresses,
      selectedAddress,
      lastOrder,
      lastPaymentMethod,
      lastRemoved,
      couponNotice,
      toast,
      wishlistOpen,
      addToBag,
      updateItemQty,
      updateItemVariant,
      removeFromBag,
      moveToWishlist,
      undoRemove,
      dismissUndo,
      toggleWishlist,
      applyCoupon,
      removeCoupon,
      dismissCouponNotice,
      selectAddress,
      saveAddress,
      completeOrder,
      clearBagAndCoupon,
      showToast,
    ]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used inside a ShopProvider.');
  }
  return ctx;
}
