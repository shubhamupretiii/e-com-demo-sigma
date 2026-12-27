/* =========================================================
   Tote & Toast — Cart Page Controller
   ========================================================= */

import { escapeHTML, formatPrice } from '../config.js';
import { getCoupons } from '../data.js';
import {
  getCart,
  setCartItemQty,
  removeFromCart,
  getAppliedCoupon,
  applyCoupon,
  clearCoupon,
  calculateTotals
} from '../store.js';
import {
  renderShell,
  renderBreadcrumbs,
  renderEmptyState,
  showToast,
  ICONS
} from '../components.js';
import { initMotion, scheduleScrollRefresh } from '../motion.js';

let coupons = [];

async function init() {
  initMotion();
  renderShell();
  renderBreadcrumbs(document.getElementById('breadcrumbs'), [
    { label: 'Home', href: 'index.html' },
    { label: 'Cart' }
  ]);

  try {
    coupons = await getCoupons();
  } catch {
    coupons = [];
  }

  render();
  window.addEventListener('tt:cart-changed', render);
  window.addEventListener('tt:coupon-changed', render);
}

function render() {
  const root = document.getElementById('cart-root');
  const cart = getCart();

  if (!cart.length) {
    root.innerHTML = renderEmptyState({
      title: 'Your tote is feeling light',
      message: 'Add a cozy tee, crisp Honeycrisp apples, or anything else that catches your eye.',
      ctaLabel: 'Start Shopping',
      ctaHref: 'index.html',
      icon: 'bag'
    });
    scheduleScrollRefresh(80);
    return;
  }

  const coupon = getAppliedCoupon();
  const totals = calculateTotals(cart, coupon);

  const shipText =
    totals.remainingForFreeShip > 0
      ? `Add ${formatPrice(totals.remainingForFreeShip)} more for free delivery!`
      : 'You unlocked free delivery!';

  root.innerHTML = `
    <div class="two-col-flow">
      <div>
        <div class="ship-meter">
          <div class="ship-meter__text">${escapeHTML(shipText)}</div>
          <div class="ship-meter__track">
            <div class="ship-meter__fill" style="transform:scaleX(${totals.freeShipProgress.toFixed(3)})"></div>
          </div>
        </div>

        <div class="cart-list">
          ${cart
            .map(
              (item) => `
              <article class="cart-item">
                <a class="cart-item__img" href="product.html?id=${encodeURIComponent(item.id)}">
                  <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" width="112" height="112">
                </a>
                <div class="cart-item__body">
                  <div class="cart-item__top">
                    <div>
                      <h2 class="cart-item__title"><a href="product.html?id=${encodeURIComponent(item.id)}">${escapeHTML(item.name)}</a></h2>
                      <div class="cart-item__variant">${escapeHTML(item.subcategory)} &bull; ${escapeHTML(item.variantLabel)}</div>
                    </div>
                    <button class="icon-btn" type="button" data-remove-key="${escapeHTML(item.key)}" aria-label="Remove ${escapeHTML(item.name)}">
                      ${ICONS.trash}
                    </button>
                  </div>
                  <div class="cart-item__bottom">
                    <div class="stepper" aria-label="Quantity for ${escapeHTML(item.name)}">
                      <button class="stepper__btn" type="button" data-qty-key="${escapeHTML(item.key)}" data-next="${item.qty - 1}" aria-label="Decrease quantity">&minus;</button>
                      <span class="stepper__val">${item.qty}</span>
                      <button class="stepper__btn" type="button" data-qty-key="${escapeHTML(item.key)}" data-next="${item.qty + 1}" aria-label="Increase quantity">+</button>
                    </div>
                    <div style="text-align:right;">
                      <span class="price">${formatPrice(item.price * item.qty)}</span>
                      ${item.qty > 1 ? `<div class="muted" style="font-size:0.78rem;">${formatPrice(item.price)} each</div>` : ''}
                    </div>
                  </div>
                </div>
              </article>`
            )
            .join('')}
        </div>
      </div>

      <aside class="panel sticky-summary" aria-label="Order summary">
        <h2 style="font-size:1.3rem; margin-bottom:10px;">Order Summary</h2>

        <form class="coupon-form" id="coupon-form" novalidate>
          <label class="sr-only" for="coupon-input">Promo code</label>
          <input id="coupon-input" type="text" placeholder="Coupon code" value="${coupon ? escapeHTML(coupon.code) : ''}">
          <button class="btn btn--cream btn--sm" type="submit">Apply</button>
        </form>

        <div class="coupon-hints" aria-label="Demo coupon codes">
          ${coupons
            .map(
              (c) => `<button class="coupon-pill" type="button" data-quick-coupon="${escapeHTML(c.code)}" title="${escapeHTML(c.description)}">${escapeHTML(c.code)}</button>`
            )
            .join('')}
        </div>

        ${
          coupon
            ? `<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; padding:8px 12px; border-radius:12px; background:${totals.couponValid ? 'var(--success-bg)' : 'var(--warning-bg)'}; color:${totals.couponValid ? 'var(--success-text)' : 'var(--warning-text)'}; font-size:0.86rem; font-weight:700;">
                <span>${escapeHTML(totals.couponMessage)}</span>
                <button type="button" id="coupon-clear" style="color:inherit; font-weight:800; min-width:32px; min-height:32px;" aria-label="Remove coupon">&times;</button>
              </div>`
            : ''
        }

        <div class="summary-rows">
          <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(totals.subtotal)}</strong></div>
          ${totals.discount > 0 ? `<div class="summary-row summary-row--discount"><span>Coupon Discount</span><strong>&minus;${formatPrice(totals.discount)}</strong></div>` : ''}
          <div class="summary-row"><span>Delivery</span><strong>${totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping)}</strong></div>
          <div class="summary-row summary-row--total"><span>Total</span><strong>${formatPrice(totals.total)}</strong></div>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px; margin-top:18px;">
          <a class="btn btn--primary btn--lg btn--block" href="checkout.html">Proceed to Checkout</a>
          <a class="btn btn--outline btn--sm btn--block" href="grocery.html">Add Groceries</a>
        </div>
        <p class="muted" style="font-size:0.8rem; text-align:center; margin:12px 0 0;">Demo cart only &bull; Taxes and payments are simulated.</p>
      </aside>
    </div>
  `;

  root.querySelectorAll('[data-qty-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-qty-key');
      const next = Number(btn.getAttribute('data-next'));
      setCartItemQty(key, next);
      if (next <= 0) showToast('Item removed from cart');
    });
  });

  root.querySelectorAll('[data-remove-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeFromCart(btn.getAttribute('data-remove-key'));
      showToast('Item removed from cart');
    });
  });

  const applyCode = (raw) => {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) {
      showToast('Enter a coupon code first.');
      return;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === code);
    if (!found) {
      showToast(`Code "${code}" not recognized. Try WELCOME10.`);
      return;
    }
    applyCoupon(found);
    showToast(`Applied ${found.code}!`, 'accent');
  };

  root.querySelector('#coupon-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    applyCode(root.querySelector('#coupon-input').value);
  });

  root.querySelectorAll('[data-quick-coupon]').forEach((btn) => {
    btn.addEventListener('click', () => applyCode(btn.getAttribute('data-quick-coupon')));
  });

  root.querySelector('#coupon-clear')?.addEventListener('click', () => {
    clearCoupon();
    showToast('Coupon removed');
  });

  scheduleScrollRefresh(80);
}

init();
