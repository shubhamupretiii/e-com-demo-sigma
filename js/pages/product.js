/* =========================================================
   Tote & Toast — Product Detail Page Controller
   ========================================================= */

import { getQueryParam, escapeHTML, formatPrice } from '../config.js';
import { getProducts, getRelatedProducts } from '../data.js';
import { addToCart, isWishlisted, toggleWishlist } from '../store.js';
import {
  renderShell,
  renderBreadcrumbs,
  renderProductCard,
  bindProductCardActions,
  renderEmptyState,
  renderStars,
  showToast,
  ICONS
} from '../components.js';
import { initMotion, init3DTilt, scheduleScrollRefresh, observeImagesForRefresh } from '../motion.js';

let allProducts = [];

async function init() {
  initMotion();
  renderShell();

  const root = document.getElementById('product-root');
  const id = getQueryParam('id') || '';

  try {
    allProducts = await getProducts();
    const product = allProducts.find((p) => p.id === id);

    if (!product) {
      document.title = 'Product Not Found — Tote & Toast';
      renderBreadcrumbs(document.getElementById('breadcrumbs'), [
        { label: 'Home', href: 'index.html' },
        { label: 'Not Found' }
      ]);
      root.innerHTML = renderEmptyState({
        title: 'We could not find that item',
        message: 'It may have moved or the link might be missing its product ID.',
        ctaLabel: 'Browse All Picks',
        ctaHref: 'search.html',
        icon: 'search'
      });
      return;
    }

    document.title = `${product.name} — Tote & Toast`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', product.shortDescription);

    renderBreadcrumbs(document.getElementById('breadcrumbs'), [
      { label: 'Home', href: 'index.html' },
      { label: product.category === 'grocery' ? 'Grocery' : 'Clothes', href: `${product.category}.html` },
      { label: product.subcategory, href: `${product.category}.html?sub=${encodeURIComponent(product.subcategory)}` },
      { label: product.name }
    ]);

    renderProduct(root, product);
    renderRelated(product);
    observeImagesForRefresh(document.body);
    scheduleScrollRefresh(100);
  } catch (err) {
    console.error(err);
    root.innerHTML = renderEmptyState({
      title: 'Could not load product',
      message: 'Please run on a local server to load data/products.json.',
      ctaLabel: 'Home',
      ctaHref: 'index.html'
    });
  }
}

function renderProduct(root, p) {
  const isGrocery = p.category === 'grocery';
  let selectedSize = !isGrocery ? (p.sizes?.[1] || p.sizes?.[0] || 'M') : null;
  let selectedColor = !isGrocery ? (p.colors?.[0]?.name || 'Default') : null;
  let selectedWeight = isGrocery ? (p.weights?.[0] || 'Standard') : null;
  let qty = 1;
  const wished = isWishlisted(p.id);

  const views = [
    { key: 'default', label: 'Front view' },
    { key: 'zoom', label: 'Close-up' },
    { key: 'detail', label: 'Texture detail' },
    { key: 'alt', label: 'Studio angle' }
  ];

  root.innerHTML = `
    <article class="product-detail">
      <div class="gallery">
        <div class="gallery__main" id="gallery-main" data-view="default">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" width="600" height="600" fetchpriority="high">
        </div>
        <div class="gallery__thumbs" role="group" aria-label="Product views">
          ${views
            .map(
              (v, idx) => `
              <button class="gallery__thumb ${idx === 0 ? 'is-active' : ''}" type="button" data-view="${v.key}" aria-label="${v.label}">
                <img src="${escapeHTML(p.image)}" alt="" width="140" height="140" style="${v.key === 'zoom' ? 'transform:scale(1.25)' : v.key === 'detail' ? 'transform:scale(1.42) translate(6%,4%)' : v.key === 'alt' ? 'transform:scale(1.1) rotate(-3deg)' : ''}">
              </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="pd-info">
        <div class="pd-info__meta">
          <span class="badge badge--cream">${escapeHTML(p.subcategory)}</span>
          ${p.badge ? `<span class="badge badge--red">${escapeHTML(p.badge)}</span>` : ''}
          ${p.organic ? `<span class="badge badge--green">Organic</span>` : ''}
        </div>

        <h1 class="pd-info__title">${escapeHTML(p.name)}</h1>

        <div class="pd-rating">
          <span class="pd-rating__stars" aria-hidden="true">${renderStars(p.rating)}</span>
          <span>${p.rating.toFixed(1)}</span>
          <span class="muted">(${p.reviewCount} reviews)</span>
        </div>

        <div class="pd-price-row">
          <span class="pd-price">${formatPrice(p.price)}</span>
          ${p.compareAtPrice ? `<span class="price-compare" style="font-size:1.1rem;">${formatPrice(p.compareAtPrice)}</span>` : ''}
          ${p.compareAtPrice ? `<span class="badge badge--green">Save ${formatPrice(p.compareAtPrice - p.price)}</span>` : ''}
        </div>

        <p class="pd-desc">${escapeHTML(p.description)}</p>

        ${
          !isGrocery
            ? `
            <div class="pd-option-group">
              <div class="pd-option-label">Colour:<span id="sel-color-label">${escapeHTML(selectedColor)}</span></div>
              <div class="filter-swatch-grid">
                ${(p.colors || [])
                  .map(
                    (c, i) => `<button class="swatch ${i === 0 ? 'is-active' : ''}" type="button" data-pd-color="${escapeHTML(c.name)}" style="--swatch-color:${escapeHTML(c.hex)}" aria-pressed="${i === 0}" aria-label="${escapeHTML(c.name)}" title="${escapeHTML(c.name)}"></button>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="pd-option-group">
              <div class="pd-option-label">Size:<span id="sel-size-label">${escapeHTML(selectedSize)}</span></div>
              <div class="chip-row">
                ${(p.sizes || [])
                  .map(
                    (sz) => `<button class="chip ${sz === selectedSize ? 'is-active' : ''}" type="button" data-pd-size="${escapeHTML(sz)}" aria-pressed="${sz === selectedSize}">${escapeHTML(sz)}</button>`
                  )
                  .join('')}
              </div>
            </div>`
            : `
            <div class="pd-option-group">
              <div class="pd-option-label">Pack / Weight:<span id="sel-weight-label">${escapeHTML(selectedWeight)}</span></div>
              <div class="chip-row">
                ${(p.weights || [])
                  .map(
                    (w, i) => `<button class="chip ${i === 0 ? 'is-active' : ''}" type="button" data-pd-weight="${escapeHTML(w)}" aria-pressed="${i === 0}">${escapeHTML(w)}</button>`
                  )
                  .join('')}
              </div>
            </div>`
        }

        <div class="pd-buy-row">
          <div class="stepper" aria-label="Quantity">
            <button class="stepper__btn" type="button" id="pd-dec" aria-label="Decrease quantity">&minus;</button>
            <span class="stepper__val" id="pd-qty" aria-live="polite">1</span>
            <button class="stepper__btn" type="button" id="pd-inc" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn btn--primary btn--lg" type="button" id="pd-add">Add to Cart &bull; ${formatPrice(p.price)}</button>
          <button class="icon-btn" type="button" id="pd-wish" style="width:52px; height:52px;" aria-pressed="${wished}" aria-label="${wished ? 'Remove from wishlist' : 'Save to wishlist'}">
            ${wished ? ICONS.heartFill : ICONS.heart}
          </button>
        </div>

        <div class="pd-perks">
          <span>${isGrocery ? 'Chilled tote same-day delivery' : 'Free 30-day size exchanges'}</span>
          <span>Free shipping on orders ₹999+</span>
        </div>

        <div class="accordion">
          <div class="accordion-item is-open">
            <button class="accordion-item__btn" type="button" aria-expanded="true">
              <span>${isGrocery ? 'Freshness &amp; Storage' : 'Fabric &amp; Care Details'}</span>
              <span class="accordion-item__chevron">${ICONS.chevronDown}</span>
            </button>
            <div class="accordion-item__panel">
              <ul class="detail-list">
                ${(p.details || []).map((d) => `<li>${escapeHTML(d)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="accordion-item">
            <button class="accordion-item__btn" type="button" aria-expanded="false">
              <span>Delivery &amp; Demo Notice</span>
              <span class="accordion-item__chevron">${ICONS.chevronDown}</span>
            </button>
            <div class="accordion-item__panel" hidden>
              Combine clothes and groceries in one checkout and pick a 2-hour delivery slot. This storefront runs locally in your browser — no real charges occur.
            </div>
          </div>
        </div>
      </div>
    </article>
  `;

  // Gallery thumbs + subtle interactive 3D tilt on main gallery image
  const main = root.querySelector('#gallery-main');
  init3DTilt(main, { maxTilt: 6, scale: 1.02, perspective: 1100 });
  root.querySelectorAll('.gallery__thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.gallery__thumb').forEach((t) => t.classList.remove('is-active'));
      btn.classList.add('is-active');
      main.setAttribute('data-view', btn.getAttribute('data-view'));
    });
  });

  // Color selector
  root.querySelectorAll('[data-pd-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedColor = btn.getAttribute('data-pd-color');
      root.querySelectorAll('[data-pd-color]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      root.querySelector('#sel-color-label').textContent = selectedColor;
    });
  });

  // Size selector
  root.querySelectorAll('[data-pd-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSize = btn.getAttribute('data-pd-size');
      root.querySelectorAll('[data-pd-size]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      root.querySelector('#sel-size-label').textContent = selectedSize;
    });
  });

  // Weight selector
  root.querySelectorAll('[data-pd-weight]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedWeight = btn.getAttribute('data-pd-weight');
      root.querySelectorAll('[data-pd-weight]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      root.querySelector('#sel-weight-label').textContent = selectedWeight;
    });
  });

  // Quantity stepper
  const qtyEl = root.querySelector('#pd-qty');
  const addBtn = root.querySelector('#pd-add');
  const updateQty = (delta) => {
    qty = Math.max(1, Math.min(20, qty + delta));
    qtyEl.textContent = String(qty);
    addBtn.textContent = `Add to Cart • ${formatPrice(p.price * qty)}`;
  };
  root.querySelector('#pd-dec').addEventListener('click', () => updateQty(-1));
  root.querySelector('#pd-inc').addEventListener('click', () => updateQty(1));

  // Add to Cart
  addBtn.addEventListener('click', () => {
    const label = isGrocery ? selectedWeight : `${selectedSize} / ${selectedColor}`;
    addToCart(p, qty, { label });
    showToast(`Added ${qty} × ${p.name} (${label})`, 'accent');
  });

  // Wishlist toggle
  const wishBtn = root.querySelector('#pd-wish');
  wishBtn.addEventListener('click', () => {
    const added = toggleWishlist(p.id);
    wishBtn.setAttribute('aria-pressed', String(added));
    wishBtn.innerHTML = added ? ICONS.heartFill : ICONS.heart;
    wishBtn.style.color = added ? 'var(--red)' : '';
    showToast(added ? `Saved ${p.name} to wishlist` : `Removed from wishlist`);
  });

  // Accordion
  root.querySelectorAll('.accordion-item__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const panel = item.querySelector('.accordion-item__panel');
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      scheduleScrollRefresh(80);
    });
  });
}

function renderRelated(product) {
  const sec = document.getElementById('related-section');
  const grid = document.getElementById('related-grid');
  const related = getRelatedProducts(allProducts, product, 4);
  if (!related.length) return;
  sec.hidden = false;
  grid.innerHTML = related.map((p) => renderProductCard(p, { lazy: true })).join('');
  bindProductCardActions(grid, () => allProducts);
  init3DTilt('.product-card', { maxTilt: 7, scale: 1.025, perspective: 1000, scope: grid });
}

init();
