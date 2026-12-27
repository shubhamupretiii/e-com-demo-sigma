/* =========================================================
   Tote & Toast — Search Page Controller
   ========================================================= */

import { getQueryParam, formatPrice } from '../config.js';
import { getProducts, searchProducts, sortProducts } from '../data.js';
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
import { initMotion, init3DTilt, scheduleScrollRefresh, observeImagesForRefresh } from '../motion.js';

let allProducts = [];
const state = {
  q: '',
  cat: 'all',
  maxPrice: 3000,
  saleOnly: false,
  sort: 'featured'
};

async function init() {
  initMotion();
  renderShell();

  state.q = getQueryParam('q').trim();
  const input = document.getElementById('search-page-input');
  input.value = state.q;

  renderBreadcrumbs(document.getElementById('breadcrumbs'), [
    { label: 'Home', href: 'index.html' },
    { label: 'Search' }
  ]);

  const grid = document.getElementById('search-grid');
  grid.innerHTML = renderProductSkeletons(6);

  setupSheet();

  try {
    allProducts = await getProducts();
    bindProductCardActions(grid, () => allProducts);
    bindControls();
    render();
  } catch (err) {
    console.error(err);
    grid.innerHTML = renderEmptyState({
      title: 'Search unavailable',
      message: 'Please serve this site locally to read data/products.json.',
      ctaLabel: 'Back Home',
      ctaHref: 'index.html'
    });
  }
}

function setupSheet() {
  const panel = document.getElementById('filter-panel');
  const openBtn = document.getElementById('filter-open');
  const closeBtn = document.getElementById('filter-close');
  const applyBtn = document.getElementById('filter-apply');

  const closeSheet = () => {
    panel.classList.remove('is-open');
    openBtn?.setAttribute('aria-expanded', 'false');
    closeOverlay(closeSheet);
  };
  const openSheet = () => {
    panel.classList.add('is-open');
    openBtn?.setAttribute('aria-expanded', 'true');
    openOverlay(closeSheet);
    closeBtn?.focus();
  };

  openBtn?.addEventListener('click', openSheet);
  closeBtn?.addEventListener('click', closeSheet);
  applyBtn?.addEventListener('click', closeSheet);
}

function bindControls() {
  document.getElementById('search-cat-chips').querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cat = btn.getAttribute('data-cat');
      document.getElementById('search-cat-chips').querySelectorAll('[data-cat]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      render();
    });
  });

  const slider = document.getElementById('search-price-slider');
  const label = document.getElementById('search-price-label');
  slider.addEventListener('input', () => {
    state.maxPrice = Number(slider.value);
    label.textContent = formatPrice(state.maxPrice);
    render();
  });

  document.getElementById('search-sale-only').addEventListener('change', (e) => {
    state.saleOnly = e.target.checked;
    render();
  });

  document.getElementById('search-sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    render();
  });

  document.getElementById('search-reset').addEventListener('click', () => {
    state.cat = 'all';
    state.maxPrice = 3000;
    state.saleOnly = false;
    state.sort = 'featured';
    slider.value = '3000';
    label.textContent = '₹3,000';
    document.getElementById('search-sale-only').checked = false;
    document.getElementById('search-sort').value = 'featured';
    document.getElementById('search-cat-chips').querySelectorAll('[data-cat]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-cat') === 'all');
    });
    render();
  });
}

function render() {
  const heading = document.getElementById('search-heading');
  const countEl = document.getElementById('search-count');
  const grid = document.getElementById('search-grid');

  heading.textContent = state.q ? `Results for "${state.q}"` : 'Browse All Picks';

  let list = searchProducts(allProducts, state.q);
  list = list.filter((p) => {
    if (state.cat !== 'all' && p.category !== state.cat) return false;
    if (p.price > state.maxPrice) return false;
    if (state.saleOnly && !p.compareAtPrice) return false;
    return true;
  });
  list = sortProducts(list, state.sort);

  countEl.textContent = `${list.length} ${list.length === 1 ? 'result' : 'results'}`;

  if (!list.length) {
    grid.style.display = 'block';
    grid.innerHTML = renderEmptyState({
      title: 'Nothing matched that search',
      message: 'Try popular picks like "tee", "hoodie", "apples", "milk", or "organic".',
      icon: 'search'
    });
    const wrap = document.createElement('div');
    wrap.className = 'chip-row';
    wrap.style.justifyContent = 'center';
    ['tee', 'dress', 'apples', 'cookies', 'organic'].forEach((term) => {
      const a = document.createElement('a');
      a.className = 'chip';
      a.href = `search.html?q=${encodeURIComponent(term)}`;
      a.textContent = term;
      wrap.appendChild(a);
    });
    grid.querySelector('.empty-state')?.appendChild(wrap);
  } else {
    grid.style.display = '';
    grid.innerHTML = list.map((p) => renderProductCard(p, { lazy: true })).join('');
    observeImagesForRefresh(grid);
    init3DTilt('.product-card', { maxTilt: 7, scale: 1.025, perspective: 1000, scope: grid });
  }

  scheduleScrollRefresh(80);
}

init();
