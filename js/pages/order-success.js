/* =========================================================
   Tote & Toast — Order Success Controller
   ========================================================= */

import { escapeHTML, formatPrice } from '../config.js';
import { getLastOrder } from '../store.js';
import { renderShell, renderEmptyState, ICONS } from '../components.js';
import { initMotion } from '../motion.js';

function init() {
  initMotion();
  renderShell();

  const root = document.getElementById('success-root');
  const order = getLastOrder();

  if (!order) {
    root.innerHTML = renderEmptyState({
      title: 'No recent order found',
      message: 'Place a quick demo order from checkout to see your confirmation receipt here.',
      ctaLabel: 'Shop Tote & Toast',
      ctaHref: 'index.html',
      icon: 'bag'
    });
    return;
  }

  root.innerHTML = `
    <section class="success-card" aria-labelledby="success-heading">
      <div class="success-badge">${ICONS.check}</div>
      <span class="badge badge--green" style="margin-bottom:12px;">Demo Order Placed</span>
      <h1 id="success-heading" style="margin-bottom:8px;">Yay! Your tote is packed in spirit.</h1>
      <p class="muted" style="max-width:480px; margin:0 auto;">
        Thanks, <strong>${escapeHTML(order.customer.name)}</strong>! This is a frontend-only demo confirmation — no real payment was taken.
      </p>

      <div class="success-meta">
        <div>
          <span class="muted" style="font-size:0.78rem; font-weight:700; display:block;">ORDER ID</span>
          <strong style="font-family:var(--font-display); font-size:1.05rem;">${escapeHTML(order.id)}</strong>
        </div>
        <div>
          <span class="muted" style="font-size:0.78rem; font-weight:700; display:block;">DELIVERY SLOT</span>
          <strong style="font-family:var(--font-display); font-size:0.96rem;">${escapeHTML(order.slot)}</strong>
        </div>
        <div>
          <span class="muted" style="font-size:0.78rem; font-weight:700; display:block;">PAYMENT</span>
          <strong style="font-family:var(--font-display); font-size:0.96rem;">${escapeHTML(order.payment)}</strong>
        </div>
      </div>

      <div style="text-align:left; margin-bottom:20px;">
        <h2 style="font-size:1.1rem; margin-bottom:8px;">Delivering to</h2>
        <p class="muted" style="margin:0;">${escapeHTML(order.customer.address)}, ${escapeHTML(order.customer.city)} ${escapeHTML(order.customer.zip)} &bull; ${escapeHTML(order.customer.phone)}</p>
      </div>

      <div style="text-align:left; margin-bottom:20px;">
        <h2 style="font-size:1.1rem; margin-bottom:8px;">Items Summary</h2>
        ${(order.items || [])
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
        <div class="summary-rows" style="margin-top:14px;">
          <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(order.totals.subtotal)}</strong></div>
          ${order.totals.discount > 0 ? `<div class="summary-row summary-row--discount"><span>Discount (${escapeHTML(order.couponCode || '')})</span><strong>&minus;${formatPrice(order.totals.discount)}</strong></div>` : ''}
          <div class="summary-row"><span>Delivery</span><strong>${order.totals.shipping === 0 ? 'FREE' : formatPrice(order.totals.shipping)}</strong></div>
          <div class="summary-row summary-row--total"><span>Total</span><strong>${formatPrice(order.totals.total)}</strong></div>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:12px; margin-top:24px;">
        <a class="btn btn--primary btn--lg" href="index.html">Continue Shopping</a>
        <button class="btn btn--outline btn--lg" type="button" id="print-receipt">Print Receipt</button>
      </div>
    </section>
  `;

  document.getElementById('print-receipt')?.addEventListener('click', () => window.print());
}

init();
