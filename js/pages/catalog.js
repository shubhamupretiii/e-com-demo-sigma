/* =========================================================
   Tote & Toast — Shared Catalog Controller (Clothes & Grocery)
   Handles filters, mobile bottom sheet with scroll lock,
   sorting, URL params, and ScrollTrigger refresh.
   ========================================================= */

import { getQueryParam, escapeHTML, formatPrice } from '../config.js';
import { getProducts, sortProducts } from '../data.js';
import {
  renderShell,
  renderBreadcrumbs,
  renderProductSkeletons,
  renderProductCard,
  bindProductCardActions,
  renderEmptyState,
  openOverlay,
  closeOverlay
} from '../components.js';
import {
  initMotion,
  init3DTilt,
  scheduleScrollRefresh,
  observeImagesForRefresh
} from '../motion.js';

const category = document.body.getAttribute('data-catalog') === 'grocery' ? 'grocery' : 'clothes';
const isGrocery = category === 'grocery';

const SUBCATS = isGrocery
  ? ['All', 'Fruits', 'Vegetables', 'Dairy', 'Snacks', 'Staples']
  : ['All', 'Men', 'Women', 'Kids'];

const state = {
  sub: 'All',
  size: '',
  color: '',
  maxPrice: isGrocery ? 800 : 3000,
  organicOnly: false,
  onSaleOnly: false,
  sort: 'featured'
};

let categoryProducts = [];
let allColors = [];
let allSizes = [];

async function init() {
  initMotion();
  renderShell();

  renderBreadcrumbs(document.getElementById('breadcrumbs'), [
    { label: 'Home', href: 'index.html' },
    { label: isGrocery ? 'Grocery' : 'Clothes' }
  ]);

  const initialSub = getQueryParam('sub');
  if (initialSub && SUBCATS.some((s) => s.toLowerCase() === initialSub.toLowerCase())) {
    state.sub = SUBCATS.find((s) => s.toLowerCase() === initialSub.toLowerCase());
  }

  const grid = document.getElementById('catalog-grid');
  grid.innerHTML = renderProductSkeletons(6);

  setupDrawer();

  try {
    const products = await getProducts();
    categoryProducts = products.filter((p) => p.category === category);

    if (!isGrocery) {
      const colorMap = new Map();
      const sizeSet = new Set();
      categoryProducts.forEach((p) => {
        (p.sizes || []).forEach((s) => sizeSet.add(s));
        (p.colors || []).forEach((c) => {
          if (!colorMap.has(c.name)) colorMap.set(c.name, c.hex);
        });
      });
      allSizes = ['XS', 'S', 'M', 'L', 'XL', '2-3Y', '4-5Y', '6-7Y', '8-9Y'].filter((s) => sizeSet.has(s));
      allColors = Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex }));
    }

    renderSubcatBar();
    renderFilterBody();

    const sortEl = document.getElementById('sort-select');
    sortEl.addEventListener('change', () => {
      state.sort = sortEl.value;
      applyAndRender();
    });

    bindProductCardActions(grid, () => categoryProducts, { groceryStepper: isGrocery });
    applyAndRender();
  } catch (err) {
    console.error(err);
    grid.innerHTML = renderEmptyState({
      title: 'Could not load products',
      message: 'Please run this site on a local server (see README.md).',
      ctaLabel: 'Back Home',
      ctaHref: 'index.html'
    });
  }
}

function setupDrawer() {
  const panel = document.getElementById('filter-panel');
  const openBtn = document.getElementById('filter-open');
  const closeBtn = document.getElementById('filter-close');
  const applyBtn = document.getElementById('filter-apply');
  const resetBtn = document.getElementById('filter-reset');

  const closeSheet = () => {
    panel.classList.remove('is-open');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    closeOverlay(closeSheet);
  };

  const openSheet = () => {
    panel.classList.add('is-open');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    openOverlay(closeSheet);
    if (closeBtn) closeBtn.focus();
  };

  if (openBtn) openBtn.addEventListener('click', openSheet);
  if (closeBtn) closeBtn.addEventListener('click', closeSheet);
  if (applyBtn) applyBtn.addEventListener('click', closeSheet);
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.sub = 'All';
      state.size = '';
      state.color = '';
      state.maxPrice = isGrocery ? 800 : 3000;
      state.organicOnly = false;
      state.onSaleOnly = false;
      state.sort = 'featured';
      document.getElementById('sort-select').value = 'featured';
      renderSubcatBar();
      renderFilterBody();
      applyAndRender();
    });
  }
}

function renderSubcatBar() {
  const bar = document.getElementById('subcat-bar');
  bar.innerHTML = SUBCATS.map(
    (s) => `<button class="chip ${state.sub === s ? 'is-active' : ''}" type="button" data-sub="${escapeHTML(s)}" aria-pressed="${state.sub === s}">${escapeHTML(s)}</button>`
  ).join('');

  bar.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sub = btn.getAttribute('data-sub');
      renderSubcatBar();
      applyAndRender();
    });
  });
}

function renderFilterBody() {
  const body = document.getElementById('filter-body');
  const maxBound = isGrocery ? 800 : 3000;
  const step = isGrocery ? 50 : 100;

  let html = '';

  if (!isGrocery) {
    html += `
      <div class="filter-group">
        <div class="filter-group__title">Size</div>
        <div class="filter-chip-grid">
          ${allSizes
            .map(
              (sz) => `<button class="chip ${state.size === sz ? 'is-active' : ''}" type="button" data-size="${escapeHTML(sz)}" aria-pressed="${state.size === sz}">${escapeHTML(sz)}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="filter-group">
        <div class="filter-group__title">Colour</div>
        <div class="filter-swatch-grid">
          ${allColors
            .slice(0, 8)
            .map(
              (c) => `<button class="swatch ${state.color === c.name ? 'is-active' : ''}" type="button" data-color="${escapeHTML(c.name)}" style="--swatch-color:${escapeHTML(c.hex)}" aria-pressed="${state.color === c.name}" aria-label="${escapeHTML(c.name)}" title="${escapeHTML(c.name)}"></button>`
            )
            .join('')}
        </div>
      </div>
    `;
  } else {
    html += `
      <div class="filter-group">
        <div class="filter-group__title">Preferences</div>
        <label class="check-row">
          <input type="checkbox" id="filter-organic" ${state.organicOnly ? 'checked' : ''}>
          <span>Organic picks only</span>
        </label>
      </div>
    `;
  }

  html += `
    <div class="filter-group">
      <div class="filter-group__title">
        <span>Max Price</span>
        <span id="price-max-label" style="color:var(--red);">${formatPrice(state.maxPrice)}</span>
      </div>
      <div class="price-range">
        <label class="sr-only" for="price-slider">Maximum price</label>
        <input id="price-slider" type="range" min="${isGrocery ? 50 : 500}" max="${maxBound}" step="${step}" value="${state.maxPrice}">
        <div class="price-range__labels">
          <span>${isGrocery ? '₹50' : '₹500'}</span>
          <span>${formatPrice(maxBound)}</span>
        </div>
      </div>
    </div>
    <div class="filter-group">
      <label class="check-row">
        <input type="checkbox" id="filter-sale" ${state.onSaleOnly ? 'checked' : ''}>
        <span>On sale items only</span>
      </label>
    </div>
  `;

  body.innerHTML = html;

  body.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-size');
      state.size = state.size === val ? '' : val;
      renderFilterBody();
      applyAndRender();
    });
  });

  body.querySelectorAll('[data-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-color');
      state.color = state.color === val ? '' : val;
      renderFilterBody();
      applyAndRender();
    });
  });

  const slider = body.querySelector('#price-slider');
  const label = body.querySelector('#price-max-label');
  if (slider) {
    slider.addEventListener('input', () => {
      state.maxPrice = Number(slider.value);
      if (label) label.textContent = formatPrice(state.maxPrice);
      applyAndRender();
    });
  }

  const orgCheck = body.querySelector('#filter-organic');
  if (orgCheck) {
    orgCheck.addEventListener('change', () => {
      state.organicOnly = orgCheck.checked;
      applyAndRender();
    });
  }

  const saleCheck = body.querySelector('#filter-sale');
  if (saleCheck) {
    saleCheck.addEventListener('change', () => {
      state.onSaleOnly = saleCheck.checked;
      applyAndRender();
    });
  }
}

function getFilteredProducts() {
  return categoryProducts.filter((p) => {
    if (state.sub !== 'All' && p.subcategory !== state.sub) return false;
    if (p.price > state.maxPrice) return false;
    if (state.onSaleOnly && !p.compareAtPrice) return false;
    if (isGrocery && state.organicOnly && !p.organic) return false;
    if (!isGrocery && state.size && !(p.sizes || []).includes(state.size)) return false;
    if (!isGrocery && state.color && !(p.colors || []).some((c) => c.name === state.color)) return false;
    return true;
  });
}

function renderActiveFilters() {
  const wrap = document.getElementById('active-filters');
  const tags = [];
  if (state.sub !== 'All') tags.push({ key: 'sub', label: state.sub });
  if (state.size) tags.push({ key: 'size', label: `Size: ${state.size}` });
  if (state.color) tags.push({ key: 'color', label: state.color });
  if (state.organicOnly) tags.push({ key: 'organic', label: 'Organic' });
  if (state.onSaleOnly) tags.push({ key: 'sale', label: 'On Sale' });
  if (state.maxPrice < (isGrocery ? 800 : 3000)) tags.push({ key: 'price', label: `Up to ${formatPrice(state.maxPrice)}` });

  wrap.innerHTML = tags
    .map(
      (t) => `<button class="chip" type="button" data-clear-filter="${t.key}" style="min-height:38px; padding:0 12px; font-size:0.82rem;">${escapeHTML(t.label)} &times;</button>`
    )
    .join('');

  wrap.querySelectorAll('[data-clear-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-clear-filter');
      if (k === 'sub') state.sub = 'All';
      if (k === 'size') state.size = '';
      if (k === 'color') state.color = '';
      if (k === 'organic') state.organicOnly = false;
      if (k === 'sale') state.onSaleOnly = false;
      if (k === 'price') state.maxPrice = isGrocery ? 800 : 3000;
      renderSubcatBar();
      renderFilterBody();
      applyAndRender();
    });
  });
}

function applyAndRender() {
  const filtered = sortProducts(getFilteredProducts(), state.sort);
  const countEl = document.getElementById('catalog-count');
  const grid = document.getElementById('catalog-grid');
  const applyBtn = document.getElementById('filter-apply');

  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`;
  if (applyBtn) applyBtn.textContent = `Show ${filtered.length} Results`;

  renderActiveFilters();

  if (filtered.length === 0) {
    grid.style.display = 'block';
    grid.innerHTML = renderEmptyState({
      title: 'No matching items',
      message: 'Try loosening your filters or increasing the max price to see more picks.',
      icon: isGrocery ? 'basket' : 'shirt'
    });
    const resetInline = document.createElement('button');
    resetInline.type = 'button';
    resetInline.className = 'btn btn--primary';
    resetInline.textContent = 'Clear All Filters';
    resetInline.addEventListener('click', () => document.getElementById('filter-reset').click());
    grid.querySelector('.empty-state')?.appendChild(resetInline);
  } else {
    grid.style.display = '';
    grid.innerHTML = filtered.map((p) => renderProductCard(p, { groceryStepper: isGrocery, lazy: true })).join('');
    observeImagesForRefresh(grid);
    init3DTilt('.product-card', { maxTilt: 7, scale: 1.025, perspective: 1000, scope: grid });
  }

  scheduleScrollRefresh(90);
}

init();
