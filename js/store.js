/* =========================================================
   Tote & Toast — Client State Store (localStorage)
   Manages cart, wishlist, coupon, demo user, and last order
   ========================================================= */

import { STORE_CONFIG, makeCartKey, formatPrice } from './config.js';

const KEYS = {
  cart: 'tt_cart_v2',
  wishlist: 'tt_wishlist_v1',
  coupon: 'tt_coupon_v2',
  order: 'tt_last_order_v2',
  user: 'tt_demo_user_v1'
};

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota issues */
  }
}

function notify(topic, detail = {}) {
  window.dispatchEvent(new CustomEvent(`tt:${topic}`, { detail }));
}

/* ---------- Cart ---------- */
export function getCart() {
  const items = readJSON(KEYS.cart, []);
  return Array.isArray(items) ? items : [];
}

function saveCart(items) {
  writeJSON(KEYS.cart, items);
  notify('cart-changed', { items, count: getCartCount(items) });
}

export function getCartCount(items = getCart()) {
  return items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
}

export function getProductCartQty(productId, variantLabel = null) {
  const cart = getCart();
  if (variantLabel !== null) {
    const key = makeCartKey(productId, variantLabel);
    const hit = cart.find((i) => i.key === key);
    return hit ? hit.qty : 0;
  }
  return cart
    .filter((i) => i.id === productId)
    .reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
}

export function addToCart(product, qty = 1, variant = null) {
  if (!product || !product.id) return getCart();
  const safeQty = Math.max(1, Math.min(99, Number(qty) || 1));
  const resolvedVariant = variant || {
    label: product.category === 'grocery'
      ? (product.weights?.[0] || 'Standard')
      : `${product.sizes?.[1] || product.sizes?.[0] || 'M'} / ${product.colors?.[0]?.name || 'Default'}`
  };
  const key = makeCartKey(product.id, resolvedVariant.label);
  const cart = getCart();
  const idx = cart.findIndex((i) => i.key === key);
  if (idx >= 0) {
    cart[idx].qty = Math.min(99, cart[idx].qty + safeQty);
  } else {
    cart.push({
      key,
      id: product.id,
      name: product.name,
      category: product.category,
      subcategory: product.subcategory,
      price: Number(product.price),
      image: product.image,
      variantLabel: resolvedVariant.label,
      qty: safeQty
    });
  }
  saveCart(cart);
  return cart;
}

export function setCartItemQty(cartKey, qty) {
  const cart = getCart();
  const idx = cart.findIndex((i) => i.key === cartKey);
  if (idx < 0) return cart;
  const nextQty = Number(qty) || 0;
  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else {
    cart[idx].qty = Math.min(99, nextQty);
  }
  saveCart(cart);
  return cart;
}

export function setProductVariantQty(product, variantLabel, qty) {
  const key = makeCartKey(product.id, variantLabel);
  const cart = getCart();
  const idx = cart.findIndex((i) => i.key === key);
  const nextQty = Number(qty) || 0;
  if (idx < 0) {
    if (nextQty > 0) {
      return addToCart(product, nextQty, { label: variantLabel });
    }
    return cart;
  }
  return setCartItemQty(key, nextQty);
}

export function removeFromCart(cartKey) {
  const cart = getCart().filter((i) => i.key !== cartKey);
  saveCart(cart);
  return cart;
}

export function clearCart() {
  saveCart([]);
  clearCoupon();
}

/* ---------- Wishlist ---------- */
export function getWishlist() {
  const list = readJSON(KEYS.wishlist, []);
  return Array.isArray(list) ? list : [];
}

export function isWishlisted(productId) {
  return getWishlist().includes(productId);
}

export function toggleWishlist(productId) {
  const list = getWishlist();
  const exists = list.includes(productId);
  const next = exists ? list.filter((id) => id !== productId) : [...list, productId];
  writeJSON(KEYS.wishlist, next);
  notify('wishlist-changed', { ids: next, count: next.length, added: !exists, productId });
  return !exists;
}

export function removeFromWishlist(productId) {
  const next = getWishlist().filter((id) => id !== productId);
  writeJSON(KEYS.wishlist, next);
  notify('wishlist-changed', { ids: next, count: next.length, added: false, productId });
  return next;
}

/* ---------- Coupons ---------- */
export function getAppliedCoupon() {
  return readJSON(KEYS.coupon, null);
}

export function applyCoupon(couponObj) {
  writeJSON(KEYS.coupon, couponObj);
  notify('coupon-changed', { coupon: couponObj });
}

export function clearCoupon() {
  window.localStorage.removeItem(KEYS.coupon);
  notify('coupon-changed', { coupon: null });
}

export function evaluateCoupon(coupon, cartItems) {
  if (!coupon) return { valid: false, discount: 0, freeShipping: false, message: '' };
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  if (subtotal < (coupon.minSubtotal || 0)) {
    return {
      valid: false,
      discount: 0,
      freeShipping: false,
      message: `Add ${formatPrice(coupon.minSubtotal - subtotal)} more to unlock ${coupon.code}.`
    };
  }
  if (coupon.type === 'percent') {
    const discount = Math.round(subtotal * (coupon.value / 100) * 100) / 100;
    return { valid: true, discount, freeShipping: false, message: `${coupon.code} applied: ${coupon.value}% off!` };
  }
  if (coupon.type === 'categoryPercent') {
    const catTotal = cartItems
      .filter((i) => i.category === coupon.category)
      .reduce((s, i) => s + i.price * i.qty, 0);
    if (catTotal <= 0) {
      return { valid: false, discount: 0, freeShipping: false, message: `${coupon.code} applies to ${coupon.category} items only.` };
    }
    const discount = Math.round(catTotal * (coupon.value / 100) * 100) / 100;
    return { valid: true, discount, freeShipping: false, message: `${coupon.code} applied: ${coupon.value}% off ${coupon.category}!` };
  }
  if (coupon.type === 'fixed') {
    const discount = Math.min(subtotal, Number(coupon.value) || 0);
    return { valid: true, discount, freeShipping: false, message: `${coupon.code} applied: ${formatPrice(discount)} off!` };
  }
  if (coupon.type === 'shipping') {
    return { valid: true, discount: 0, freeShipping: true, message: `${coupon.code} applied: Free delivery!` };
  }
  return { valid: false, discount: 0, freeShipping: false, message: 'Invalid coupon.' };
}

export function calculateTotals(cartItems = getCart(), coupon = getAppliedCoupon()) {
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const couponResult = evaluateCoupon(coupon, cartItems);
  const discount = couponResult.valid ? couponResult.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const qualifiesFreeShip =
    subtotal === 0 ||
    discountedSubtotal >= STORE_CONFIG.freeShippingThreshold ||
    couponResult.freeShipping;
  const shipping = qualifiesFreeShip ? 0 : STORE_CONFIG.standardShippingFee;
  const total = Math.max(0, discountedSubtotal + shipping);
  const remainingForFreeShip = Math.max(0, STORE_CONFIG.freeShippingThreshold - discountedSubtotal);
  return {
    subtotal,
    discount,
    shipping,
    total,
    remainingForFreeShip,
    freeShipProgress: Math.min(1, discountedSubtotal / STORE_CONFIG.freeShippingThreshold),
    couponValid: couponResult.valid,
    couponMessage: couponResult.message
  };
}

/* ---------- Orders ---------- */
export function saveLastOrder(order) {
  writeJSON(KEYS.order, order);
}

export function getLastOrder() {
  return readJSON(KEYS.order, null);
}

/* ---------- Demo User ---------- */
export function getDemoUser() {
  return readJSON(KEYS.user, null);
}

export function setDemoUser(user) {
  if (user) {
    writeJSON(KEYS.user, user);
  } else {
    window.localStorage.removeItem(KEYS.user);
  }
  notify('user-changed', { user });
}
