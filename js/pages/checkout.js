/* =========================================================
   Tote & Toast — Checkout Page Controller (Demo Only)
   ========================================================= */

import { STORE_CONFIG, escapeHTML, formatPrice } from '../config.js';
import {
  getCart,
  getAppliedCoupon,
  calculateTotals,
  saveLastOrder,
  clearCart,
  getDemoUser
} from '../store.js';
import { renderShell, renderBreadcrumbs, renderEmptyState, showToast } from '../components.js';
import { initMotion, scheduleScrollRefresh } from '../motion.js';

function init() {
  initMotion();
  renderShell();
  renderBreadcrumbs(document.getElementById('breadcrumbs'), [
    { label: 'Home', href: 'index.html' },
    { label: 'Cart', href: 'cart.html' },
    { label: 'Checkout' }
  ]);

  const root = document.getElementById('checkout-root');
  const cart = getCart();

  if (!cart.length) {
    root.innerHTML = renderEmptyState({
      title: 'Nothing to check out yet',
      message: 'Fill your tote with clothes or fresh groceries before heading to checkout.',
      ctaLabel: 'Explore Store',
      ctaHref: 'index.html',
      icon: 'bag'
    });
    return;
  }

  const coupon = getAppliedCoupon();
  const totals = calculateTotals(cart, coupon);
  const user = getDemoUser();

  root.innerHTML = `
    <form class="two-col-flow" id="checkout-form" novalidate>
      <div>
        <!-- Contact & Address -->
        <section class="panel form-section" aria-labelledby="addr-heading">
          <h2 id="addr-heading" style="font-size:1.28rem; margin:0;">1. Delivery Address</h2>
          <div class="form-grid">
            <div class="field">
              <label class="field__label" for="co-name">Full Name *</label>
              <input class="field__input" id="co-name" name="name" type="text" value="${user ? escapeHTML(user.name) : ''}" placeholder="Alex Rivera" autocomplete="name" required>
              <span class="field__error" data-err="name"></span>
            </div>
            <div class="field">
              <label class="field__label" for="co-phone">Phone Number *</label>
              <input class="field__input" id="co-phone" name="phone" type="tel" placeholder="(555) 234-5678" autocomplete="tel" required>
              <span class="field__error" data-err="phone"></span>
            </div>
            <div class="field form-grid__full">
              <label class="field__label" for="co-email">Email Address *</label>
              <input class="field__input" id="co-email" name="email" type="email" value="${user ? escapeHTML(user.email) : ''}" placeholder="alex@example.com" autocomplete="email" required>
              <span class="field__error" data-err="email"></span>
            </div>
            <div class="field form-grid__full">
              <label class="field__label" for="co-address">Street Address *</label>
              <input class="field__input" id="co-address" name="address" type="text" placeholder="123 Oakwood Ave, Apt 4B" autocomplete="street-address" required>
              <span class="field__error" data-err="address"></span>
            </div>
            <div class="field">
              <label class="field__label" for="co-city">City *</label>
              <input class="field__input" id="co-city" name="city" type="text" placeholder="Portland" autocomplete="address-level2" required>
              <span class="field__error" data-err="city"></span>
            </div>
            <div class="field">
              <label class="field__label" for="co-zip">ZIP / Postal Code *</label>
              <input class="field__input" id="co-zip" name="zip" type="text" placeholder="97205" autocomplete="postal-code" required>
              <span class="field__error" data-err="zip"></span>
            </div>
          </div>
        </section>

        <!-- Delivery Slot -->
        <section class="panel form-section" aria-labelledby="slot-heading">
          <h2 id="slot-heading" style="font-size:1.28rem; margin:0;">2. Pick a Delivery Slot</h2>
          <div class="option-cards option-cards--2">
            ${STORE_CONFIG.deliverySlots
              .map(
                (slot, idx) => `
                <label class="option-card">
                  <input type="radio" name="slot" value="${escapeHTML(slot.label)}" ${idx === 0 ? 'checked' : ''}>
                  <div><strong>${escapeHTML(slot.label)}</strong><span>${escapeHTML(slot.note)}</span></div>
                </label>`
              )
              .join('')}
          </div>
        </section>

        <!-- Demo Payment -->
        <section class="panel form-section" aria-labelledby="pay-heading">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
            <h2 id="pay-heading" style="font-size:1.28rem; margin:0;">3. Payment Method</h2>
            <span class="badge badge--cream">Demo Only &bull; No Charge</span>
          </div>
          <div class="option-cards option-cards--3">
            <label class="option-card">
              <input type="radio" name="payment" value="Demo Card" checked>
              <div><strong>Card (Demo)</strong><span>Simulated approval</span></div>
            </label>
            <label class="option-card">
              <input type="radio" name="payment" value="UPI / Wallet (Demo)">
              <div><strong>Wallet (Demo)</strong><span>Instant mock pay</span></div>
            </label>
            <label class="option-card">
              <input type="radio" name="payment" value="Cash on Delivery">
              <div><strong>Cash on Drop</strong><span>Pay at doorstep</span></div>
            </label>
          </div>
          <div id="demo-card-fields" class="form-grid" style="margin-top:6px;">
            <div class="field form-grid__full">
              <label class="field__label" for="co-card">Demo Card Number (auto-filled)</label>
              <input class="field__input" id="co-card" type="text" value="4242 •••• •••• 4242" readonly>
            </div>
          </div>
          <p class="demo-note" style="margin:0;">This is a frontend-only prototype. No real card numbers are requested, transmitted, or charged.</p>
        </section>
      </div>

      <!-- Summary Column -->
      <aside class="panel sticky-summary" aria-label="Checkout summary">
        <h2 style="font-size:1.28rem; margin-bottom:10px;">Your Items (${cart.reduce((s, i) => s + i.qty, 0)})</h2>
        <div style="margin-bottom:14px;">
          ${cart
            .map(
              (item) => `
              <div class="mini-cart-item">
                <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" width="52" height="52">
                <div class="mini-cart-item__info">
                  <strong>${escapeHTML(item.name)}</strong>
                  <span class="muted">${escapeHTML(item.variantLabel)} &times; ${item.qty}</span>
                </div>
                <span class="price" style="font-size:0.96rem;">${formatPrice(item.price * item.qty)}</span>
              </div>`
            )
            .join('')}
        </div>

        <div class="summary-rows">
          <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(totals.subtotal)}</strong></div>
          ${totals.discount > 0 ? `<div class="summary-row summary-row--discount"><span>Coupon (${escapeHTML(coupon?.code || '')})</span><strong>&minus;${formatPrice(totals.discount)}</strong></div>` : ''}
          <div class="summary-row"><span>Delivery</span><strong>${totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping)}</strong></div>
          <div class="summary-row summary-row--total"><span>Total Due</span><strong>${formatPrice(totals.total)}</strong></div>
        </div>

        <button class="btn btn--primary btn--lg btn--block" type="submit" style="margin-top:18px;">Place Demo Order</button>
        <a class="btn btn--ghost btn--sm btn--block" href="cart.html" style="margin-top:8px;">&larr; Back to Cart</a>
      </aside>
    </form>
  `;

  const form = root.querySelector('#checkout-form');
  const cardFields = root.querySelector('#demo-card-fields');
  form.querySelectorAll('input[name="payment"]').forEach((r) => {
    r.addEventListener('change', () => {
      cardFields.hidden = r.value !== 'Demo Card' || !r.checked;
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      address: form.address.value.trim(),
      city: form.city.value.trim(),
      zip: form.zip.value.trim()
    };

    const errors = {};
    if (fields.name.length < 2) errors.name = 'Please enter your full name.';
    if (fields.phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a valid phone number (7+ digits).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errors.email = 'Enter a valid email address.';
    if (fields.address.length < 5) errors.address = 'Please enter your street address.';
    if (fields.city.length < 2) errors.city = 'Enter your city.';
    if (fields.zip.length < 4) errors.zip = 'Enter a valid postal code.';

    form.querySelectorAll('[data-err]').forEach((el) => {
      const k = el.getAttribute('data-err');
      el.textContent = errors[k] || '';
      el.closest('.field')?.classList.toggle('has-error', Boolean(errors[k]));
    });

    if (Object.keys(errors).length > 0) {
      const firstKey = Object.keys(errors)[0];
      form.querySelector(`[name="${firstKey}"]`)?.focus();
      showToast('Please fix the highlighted fields.');
      return;
    }

    const order = {
      id: `TT-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      customer: fields,
      slot: form.slot.value,
      payment: form.payment.value,
      items: cart,
      totals,
      couponCode: coupon?.code || null
    };

    saveLastOrder(order);
    clearCart();
    window.location.href = 'order-success.html';
  });

  scheduleScrollRefresh(80);
}

init();
