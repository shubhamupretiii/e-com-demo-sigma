/* =========================================================
   Tote & Toast — Reusable UI Components & Shell Bootstrap
   Header, Mobile Drawer, Bottom Nav, Footer, Toasts, Cards
   ========================================================= */

import { STORE_CONFIG, escapeHTML, formatPrice, getCurrentPageName, getDefaultVariant } from './config.js';
import {
  getCartCount,
  getWishlist,
  isWishlisted,
  toggleWishlist,
  addToCart,
  getProductCartQty,
  setProductVariantQty,
  getDemoUser
} from './store.js';
import { lockScroll, unlockScroll } from './motion.js';

/* ---------- Icons ---------- */
export const ICONS = {
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  heartFill: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1.2 11a2 2 0 0 1-2 2.2H6.8a2 2 0 0 1-2-2.2L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.8-4 14.2-4 16 0"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
  shirt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4 21 7l-2.5 4.5-2.5-1V20H8v-9.5l-2.5 1L3 7l5-3a4 4 0 0 0 8 0Z"/></svg>`,
  basket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h14l-1.5 9a2 2 0 0 1-2 1.6h-7a2 2 0 0 1-2-1.6L5 10Z"/><path d="M8 10 12 4l4 6M10 14v3M14 14v3"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M7 12h10M10 18h4"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 1.8h6a2 2 0 0 0 2-1.8L18 6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7h12v10H2zM14 10h4l4 4v3h-8z"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7.5 7.5 0 0 1 19 8l1 4M18.4 15A7.5 7.5 0 0 1 5 16l-1-4"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/></svg>`
};

/* ---------- Toast Notifications ---------- */
let toastRoot = null;
function ensureToastRoot() {
  if (!toastRoot) {
    toastRoot = document.createElement('div');
    toastRoot.className = 'toast-container';
    toastRoot.setAttribute('aria-live', 'polite');
    toastRoot.setAttribute('aria-atomic', 'false');
    document.body.appendChild(toastRoot);
  }
  return toastRoot;
}

export function showToast(message, variant = 'default', duration = 2600) {
  const root = ensureToastRoot();
  const el = document.createElement('div');
  el.className = `toast${variant === 'accent' ? ' toast--accent' : ''}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="toast__dot" aria-hidden="true"></span><span>${escapeHTML(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));
  window.setTimeout(() => {
    el.classList.remove('is-visible');
    window.setTimeout(() => el.remove(), 340);
  }, duration);
}

/* ---------- Shared Backdrop & Drawers ---------- */
let sharedBackdrop = null;
let openDrawerCloseFn = null;

export function getBackdrop() {
  if (!sharedBackdrop) {
    sharedBackdrop = document.createElement('div');
    sharedBackdrop.className = 'backdrop';
    sharedBackdrop.addEventListener('click', () => {
      if (openDrawerCloseFn) openDrawerCloseFn();
    });
    document.body.appendChild(sharedBackdrop);
  }
  return sharedBackdrop;
}

export function openOverlay(closeFn) {
  if (openDrawerCloseFn && openDrawerCloseFn !== closeFn) {
    openDrawerCloseFn();
  }
  openDrawerCloseFn = closeFn;
  getBackdrop().classList.add('is-open');
  lockScroll();
}

export function closeOverlay(closeFn) {
  if (openDrawerCloseFn === closeFn) {
    openDrawerCloseFn = null;
  }
  getBackdrop().classList.remove('is-open');
  unlockScroll();
}

/* ---------- Header + Mobile Drawer + Bottom Nav + Footer ---------- */
function brandHTML() {
  return `
    <a class="brand" href="index.html" aria-label="${STORE_CONFIG.name} Home">
      <img class="brand__mark" src="assets/favicon.svg" alt="" width="38" height="38">
      <span>Tote <span class="brand__amp">&amp;</span> Toast</span>
    </a>
  `;
}

export function renderShell() {
  const page = getCurrentPageName();
  const isActive = (names) => (names.includes(page) ? 'is-active' : '');
  const searchVal = new URLSearchParams(window.location.search).get('q') || '';
  const user = getDemoUser();

  const headerHost = document.getElementById('site-header');
  if (headerHost) {
    headerHost.innerHTML = `
      <div class="promo-bar">
        Free chilled &amp; apparel delivery over ₹999 &bull; Try code <strong>WELCOME10</strong> (demo store)
      </div>
      <header class="site-header">
        <div class="container site-header__inner">
          ${brandHTML()}
          <nav class="site-nav" aria-label="Main navigation">
            <a class="site-nav__link ${isActive(['index.html', ''])}" href="index.html">Home</a>
            <a class="site-nav__link ${isActive(['clothes.html'])}" href="clothes.html">Clothes</a>
            <a class="site-nav__link ${isActive(['grocery.html'])}" href="grocery.html">Grocery</a>
            <a class="site-nav__link ${isActive(['about.html'])}" href="about.html">About</a>
            <a class="site-nav__link ${isActive(['contact.html'])}" href="contact.html">Contact</a>
          </nav>
          <form class="header-search" action="search.html" method="get" role="search" aria-label="Search store">
            <label class="sr-only" for="header-search-input">Search clothes and groceries</label>
            <input id="header-search-input" class="header-search__input" type="search" name="q" value="${escapeHTML(searchVal)}" placeholder="Search tees, apples, milk..." autocomplete="off">
            <button class="header-search__btn" type="submit" aria-label="Submit search">${ICONS.search}</button>
          </form>
          <div class="header-actions">
            <a class="icon-btn header-actions__search-mobile" href="search.html" aria-label="Search">${ICONS.search}</a>
            <a class="icon-btn header-actions__account" href="login.html" aria-label="${user ? `Account (${user.name})` : 'Log in'}">${ICONS.user}</a>
            <a class="icon-btn" href="wishlist.html" aria-label="Wishlist">
              ${ICONS.heart}
              <span class="header-count" data-wish-count data-count="0">0</span>
            </a>
            <a class="icon-btn" href="cart.html" aria-label="Shopping cart">
              ${ICONS.bag}
              <span class="header-count" data-cart-count data-count="0">0</span>
            </a>
            <button class="icon-btn header-actions__menu" type="button" id="mobile-menu-open" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-drawer">
              ${ICONS.menu}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  // Mobile Menu Drawer
  const drawer = document.createElement('aside');
  drawer.id = 'mobile-drawer';
  drawer.className = 'mobile-drawer';
  drawer.setAttribute('aria-label', 'Mobile menu');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <div class="mobile-drawer__head">
      ${brandHTML()}
      <button class="icon-btn" type="button" id="mobile-menu-close" aria-label="Close menu">${ICONS.close}</button>
    </div>
    <form action="search.html" method="get" role="search">
      <label class="sr-only" for="drawer-search">Search products</label>
      <div style="position:relative;">
        <input id="drawer-search" class="header-search__input" type="search" name="q" value="${escapeHTML(searchVal)}" placeholder="Search clothes or groceries...">
        <button class="header-search__btn" type="submit" aria-label="Search">${ICONS.search}</button>
      </div>
    </form>
    <nav class="mobile-drawer__links" aria-label="Mobile links">
      <a class="mobile-drawer__link ${isActive(['index.html', ''])}" href="index.html">Home</a>
      <a class="mobile-drawer__link ${isActive(['clothes.html'])}" href="clothes.html">Clothes</a>
      <a class="mobile-drawer__link ${isActive(['grocery.html'])}" href="grocery.html">Grocery</a>
      <a class="mobile-drawer__link ${isActive(['wishlist.html'])}" href="wishlist.html">Wishlist <span class="badge badge--cream" data-wish-count>0</span></a>
      <a class="mobile-drawer__link ${isActive(['cart.html'])}" href="cart.html">Cart <span class="badge badge--red" data-cart-count>0</span></a>
      <a class="mobile-drawer__link ${isActive(['about.html'])}" href="about.html">About Us</a>
      <a class="mobile-drawer__link ${isActive(['contact.html'])}" href="contact.html">Contact</a>
      <a class="mobile-drawer__link ${isActive(['faq.html'])}" href="faq.html">FAQ</a>
      <a class="mobile-drawer__link ${isActive(['policies.html'])}" href="policies.html">Policies</a>
    </nav>
    <div class="mobile-drawer__foot">
      <a class="btn btn--primary btn--block" href="login.html">${user ? `Hi, ${escapeHTML(user.name)}` : 'Log In / Sign Up'}</a>
      <p class="muted" style="font-size:0.8rem; text-align:center; margin:0;">Frontend demo store &bull; No real payments</p>
    </div>
  `;
  document.body.appendChild(drawer);

  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = drawer.querySelector('#mobile-menu-close');

  const closeMenu = () => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    closeOverlay(closeMenu);
  };

  const openMenu = () => {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    openOverlay(closeMenu);
    closeBtn.focus();
  };

  if (openBtn) openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openDrawerCloseFn) {
      openDrawerCloseFn();
    }
  });

  // Mobile Bottom Navigation Bar
  const bottomNav = document.createElement('nav');
  bottomNav.className = 'bottom-nav';
  bottomNav.setAttribute('aria-label', 'Bottom navigation');
  bottomNav.innerHTML = `
    <a class="bottom-nav__item ${isActive(['index.html', ''])}" href="index.html">
      ${ICONS.home}<span>Home</span>
    </a>
    <a class="bottom-nav__item ${isActive(['clothes.html'])}" href="clothes.html">
      ${ICONS.shirt}<span>Clothes</span>
    </a>
    <a class="bottom-nav__item ${isActive(['grocery.html'])}" href="grocery.html">
      ${ICONS.basket}<span>Grocery</span>
    </a>
    <a class="bottom-nav__item ${isActive(['search.html'])}" href="search.html">
      ${ICONS.search}<span>Search</span>
    </a>
    <a class="bottom-nav__item ${isActive(['cart.html', 'checkout.html'])}" href="cart.html">
      ${ICONS.bag}<span>Cart</span>
      <span class="header-count" data-cart-count data-count="0">0</span>
    </a>
  `;
  document.body.appendChild(bottomNav);

  // Footer
  const footerHost = document.getElementById('site-footer');
  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              ${brandHTML()}
              <p class="muted" style="margin-top:12px; max-width:300px;">${STORE_CONFIG.tagline} Fresh produce packed cold alongside soft everyday clothes.</p>
              <p class="muted" style="font-size:0.86rem; margin-top:8px;">${STORE_CONFIG.address}<br>${STORE_CONFIG.email} &bull; ${STORE_CONFIG.phone}</p>
            </div>
            <div>
              <h2 class="footer-col__title">Shop</h2>
              <div class="footer-links">
                <a href="clothes.html">All Clothes</a>
                <a href="clothes.html?sub=Men">Men</a>
                <a href="clothes.html?sub=Women">Women</a>
                <a href="clothes.html?sub=Kids">Kids</a>
                <a href="grocery.html">Fresh Groceries</a>
              </div>
            </div>
            <div>
              <h2 class="footer-col__title">Help &amp; Info</h2>
              <div class="footer-links">
                <a href="about.html">About Us</a>
                <a href="contact.html">Contact</a>
                <a href="faq.html">FAQ</a>
                <a href="policies.html">Policies &amp; Shipping</a>
                <a href="wishlist.html">Wishlist</a>
                <a href="login.html">Account UI</a>
              </div>
            </div>
            <div>
              <h2 class="footer-col__title">Fresh Drops</h2>
              <p class="muted" style="font-size:0.9rem; margin:0;">Join our weekly note for seasonal fruit picks &amp; soft apparel restocks (demo only).</p>
              <form class="newsletter-form" id="footer-newsletter" novalidate>
                <label class="sr-only" for="footer-email">Email address</label>
                <input id="footer-email" type="email" placeholder="you@example.com" required>
                <button class="btn btn--primary btn--sm" type="submit">Join</button>
              </form>
            </div>
          </div>
          <div class="footer-bottom">
            <p style="margin:0;">&copy; ${new Date().getFullYear()} ${STORE_CONFIG.name}. Frontend-only demo storefront &mdash; no real payments.</p>
            <div class="footer-badges">
              <span class="badge badge--white">Demo Store</span>
              <span class="badge badge--white">Local Cart</span>
              <span class="badge badge--white">Same-Day Grocery</span>
            </div>
          </div>
        </div>
      </footer>
    `;

    const nlForm = footerHost.querySelector('#footer-newsletter');
    if (nlForm) {
      nlForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = nlForm.querySelector('#footer-email');
        if (!input.value.trim() || !input.value.includes('@')) {
          showToast('Please enter a valid email address.');
          input.focus();
          return;
        }
        input.value = '';
        showToast('You are on the demo list! Thanks for joining.', 'accent');
      });
    }
  }

  syncHeaderCounts();
  window.addEventListener('tt:cart-changed', syncHeaderCounts);
  window.addEventListener('tt:wishlist-changed', syncHeaderCounts);
  window.addEventListener('tt:user-changed', syncHeaderCounts);
}

export function syncHeaderCounts() {
  const cartCount = getCartCount();
  const wishCount = getWishlist().length;
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = String(cartCount);
    el.setAttribute('data-count', String(cartCount));
  });
  document.querySelectorAll('[data-wish-count]').forEach((el) => {
    el.textContent = String(wishCount);
    el.setAttribute('data-count', String(wishCount));
  });
}

/* ---------- Breadcrumbs ---------- */
export function renderBreadcrumbs(host, items) {
  if (!host) return;
  const html = items
    .map((item, idx) => {
      const isLast = idx === items.length - 1;
      const sep = idx > 0 ? `<span class="breadcrumbs__sep" aria-hidden="true"></span>` : '';
      if (isLast || !item.href) {
        return `${sep}<span aria-current="page">${escapeHTML(item.label)}</span>`;
      }
      return `${sep}<a href="${escapeHTML(item.href)}">${escapeHTML(item.label)}</a>`;
    })
    .join('');
  host.innerHTML = `<nav class="breadcrumbs" aria-label="Breadcrumb">${html}</nav>`;
}

/* ---------- Skeletons ---------- */
export function renderProductSkeletons(count = 4) {
  return Array.from({ length: count })
    .map(
      () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton skeleton-card__img"></div>
        <div class="skeleton skeleton-card__line"></div>
        <div class="skeleton skeleton-card__line skeleton-card__line--short"></div>
        <div class="skeleton skeleton-card__btn"></div>
      </div>`
    )
    .join('');
}

/* ---------- Empty State ---------- */
export function renderEmptyState({ title, message, ctaLabel, ctaHref, icon = 'basket' }) {
  return `
    <div class="empty-state">
      <div class="empty-state__icon">${ICONS[icon] || ICONS.basket}</div>
      <h2>${escapeHTML(title)}</h2>
      <p>${escapeHTML(message)}</p>
      ${ctaLabel && ctaHref ? `<a class="btn btn--primary" href="${escapeHTML(ctaHref)}">${escapeHTML(ctaLabel)}</a>` : ''}
    </div>
  `;
}

/* ---------- Stars ---------- */
export function renderStars(rating) {
  const full = Math.round(Number(rating) || 5);
  return Array.from({ length: 5 })
    .map((_, i) => `<span style="opacity:${i < full ? 1 : 0.25}">${ICONS.star}</span>`)
    .join('');
}

/* ---------- Product Card ---------- */
export function renderProductCard(product, { groceryStepper = false, lazy = true } = {}) {
  const wish = isWishlisted(product.id);
  const def = getDefaultVariant(product);
  const isGrocery = product.category === 'grocery';
  const showStepper = groceryStepper && isGrocery;
  const qtyInCart = showStepper ? getProductCartQty(product.id, def.label) : 0;

  const badgeHTML = product.badge
    ? `<span class="badge ${product.compareAtPrice ? 'badge--red' : 'badge--cream'} product-card__badge">${escapeHTML(product.badge)}</span>`
    : '';

  const compareHTML = product.compareAtPrice
    ? `<span class="price-compare">${formatPrice(product.compareAtPrice)}</span>`
    : '';

  const variantLine = isGrocery
    ? `${escapeHTML(product.weights?.[0] || 'Standard')}${product.organic ? ' • Organic' : ''}`
    : `${(product.sizes || []).length} sizes • ${(product.colors || []).length} colours`;

  const actionHTML = showStepper
    ? qtyInCart > 0
      ? `
        <div class="stepper stepper--block stepper--active" data-card-stepper data-product-id="${escapeHTML(product.id)}" data-variant="${escapeHTML(def.label)}">
          <button class="stepper__btn" type="button" data-step="-1" aria-label="Decrease quantity of ${escapeHTML(product.name)}">&minus;</button>
          <span class="stepper__val" aria-live="polite">${qtyInCart}</span>
          <button class="stepper__btn" type="button" data-step="1" aria-label="Increase quantity of ${escapeHTML(product.name)}">+</button>
        </div>`
      : `<button class="btn btn--primary btn--sm btn--block" type="button" data-quick-add="${escapeHTML(product.id)}" data-variant="${escapeHTML(def.label)}">Add &bull; ${escapeHTML(def.label)}</button>`
    : `<button class="btn btn--cream btn--sm btn--block" type="button" data-quick-add="${escapeHTML(product.id)}" data-variant="${escapeHTML(def.label)}">Add to Cart</button>`;

  return `
    <article class="product-card" data-product-card="${escapeHTML(product.id)}">
      <div class="product-card__media">
        ${badgeHTML}
        <button class="product-card__wish" type="button" data-wish-toggle="${escapeHTML(product.id)}" aria-pressed="${wish}" aria-label="${wish ? 'Remove' : 'Save'} ${escapeHTML(product.name)} ${wish ? 'from' : 'to'} wishlist">
          ${wish ? ICONS.heartFill : ICONS.heart}
        </button>
        <a href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${escapeHTML(product.name)}">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" width="400" height="400" ${lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'}>
        </a>
      </div>
      <div class="product-card__body">
        <div class="product-card__meta">
          <span>${escapeHTML(product.subcategory)}</span>
          <span class="product-card__rating">${ICONS.star} ${product.rating.toFixed(1)}</span>
        </div>
        <h3 class="product-card__title">
          <a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
        </h3>
        <div class="product-card__variant">${variantLine}</div>
        <div class="product-card__price-row">
          <span class="price ${product.compareAtPrice ? 'price--red' : ''}">${formatPrice(product.price)}</span>
          ${compareHTML}
        </div>
        <div class="product-card__action">${actionHTML}</div>
      </div>
    </article>
  `;
}

/**
 * Bind delegated click handlers for wishlist toggle, quick-add, and card quantity steppers
 */
export function bindProductCardActions(container, productsRef, { groceryStepper = false } = {}) {
  if (!container) return;

  const getProd = (id) => {
    const list = typeof productsRef === 'function' ? productsRef() : productsRef;
    return (list || []).find((p) => p.id === id);
  };

  container.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('[data-wish-toggle]');
    if (wishBtn) {
      const id = wishBtn.getAttribute('data-wish-toggle');
      const prod = getProd(id);
      const added = toggleWishlist(id);
      wishBtn.setAttribute('aria-pressed', String(added));
      wishBtn.innerHTML = added ? ICONS.heartFill : ICONS.heart;
      if (prod) {
        showToast(added ? `Saved ${prod.name} to wishlist` : `Removed ${prod.name} from wishlist`);
      }
      return;
    }

    const addBtn = e.target.closest('[data-quick-add]');
    if (addBtn) {
      const id = addBtn.getAttribute('data-quick-add');
      const variantLabel = addBtn.getAttribute('data-variant');
      const prod = getProd(id);
      if (!prod) return;
      addToCart(prod, 1, { label: variantLabel });
      showToast(`Added ${prod.name} to cart`, 'accent');
      if (groceryStepper && prod.category === 'grocery') {
        const actionWrap = addBtn.closest('.product-card__action');
        if (actionWrap) {
          const qty = getProductCartQty(prod.id, variantLabel);
          actionWrap.innerHTML = `
            <div class="stepper stepper--block stepper--active" data-card-stepper data-product-id="${escapeHTML(prod.id)}" data-variant="${escapeHTML(variantLabel)}">
              <button class="stepper__btn" type="button" data-step="-1" aria-label="Decrease quantity of ${escapeHTML(prod.name)}">&minus;</button>
              <span class="stepper__val" aria-live="polite">${qty}</span>
              <button class="stepper__btn" type="button" data-step="1" aria-label="Increase quantity of ${escapeHTML(prod.name)}">+</button>
            </div>`;
        }
      }
      return;
    }

    const stepBtn = e.target.closest('[data-card-stepper] [data-step]');
    if (stepBtn) {
      const wrap = stepBtn.closest('[data-card-stepper]');
      const id = wrap.getAttribute('data-product-id');
      const variantLabel = wrap.getAttribute('data-variant');
      const delta = Number(stepBtn.getAttribute('data-step')) || 0;
      const prod = getProd(id);
      if (!prod) return;
      const current = getProductCartQty(id, variantLabel);
      const next = Math.max(0, current + delta);
      setProductVariantQty(prod, variantLabel, next);
      if (next === 0) {
        const actionWrap = wrap.closest('.product-card__action');
        if (actionWrap) {
          actionWrap.innerHTML = `<button class="btn btn--primary btn--sm btn--block" type="button" data-quick-add="${escapeHTML(prod.id)}" data-variant="${escapeHTML(variantLabel)}">Add &bull; ${escapeHTML(variantLabel)}</button>`;
        }
        showToast(`Removed ${prod.name} from cart`);
      } else {
        wrap.querySelector('.stepper__val').textContent = String(next);
      }
    }
  });
}
