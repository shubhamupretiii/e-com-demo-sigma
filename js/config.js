/* =========================================================
   Tote & Toast — Global Configuration & Helpers
   ========================================================= */

export const STORE_CONFIG = {
  name: 'Tote & Toast',
  tagline: 'Comfy clothes & crisp groceries in one joyful tote.',
  email: 'hello@toteandtoast.demo',
  phone: '+1 (555) 014-8920',
  address: '42 Maple Lane, Market Quarter',
  freeShippingThreshold: 999,
  standardShippingFee: 49,
  currencySymbol: '₹',
  deliverySlots: [
    { id: 'today-pm', label: 'Today, 4 PM – 6 PM', note: 'Express chilled tote' },
    { id: 'tomorrow-am', label: 'Tomorrow, 8 AM – 10 AM', note: 'Morning fresh drop' },
    { id: 'tomorrow-pm', label: 'Tomorrow, 2 PM – 5 PM', note: 'Standard combined' },
    { id: 'weekend', label: 'This Weekend, 10 AM – 1 PM', note: 'Zero rush window' }
  ]
};

export function formatPrice(value) {
  const num = Math.round(Number(value) || 0);
  return `${STORE_CONFIG.currencySymbol}${num.toLocaleString('en-IN')}`;
}

export function escapeHTML(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key) || '';
}

export function getDefaultVariant(product) {
  if (!product) return { label: 'Standard', size: null, color: null, weight: null };
  if (product.category === 'grocery') {
    const weight = product.weights?.[0] || 'Standard';
    return { label: weight, size: null, color: null, weight };
  }
  const size = product.sizes?.[1] || product.sizes?.[0] || 'M';
  const color = product.colors?.[0]?.name || 'Default';
  return { label: `${size} / ${color}`, size, color, weight: null };
}

export function makeCartKey(productId, variantLabel) {
  return `${productId}__${String(variantLabel || 'Standard').trim()}`;
}

export function getCurrentPageName() {
  const path = window.location.pathname;
  const file = path.split('/').pop() || 'index.html';
  return file.toLowerCase();
}
