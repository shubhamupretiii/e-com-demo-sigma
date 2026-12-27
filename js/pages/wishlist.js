/* =========================================================
   Tote & Toast — Wishlist Page Controller
   ========================================================= */

import { getDefaultVariant } from '../config.js';
import { getProducts } from '../data.js';
import { getWishlist, addToCart } from '../store.js';
import {
  renderShell,
  renderBreadcrumbs,
  renderProductCard,
  bindProductCardActions,
  renderEmptyState,
  showToast
} from '../components.js';
import { initMotion, init3DTilt, scheduleScrollRefresh } from '../motion.js';

let allProducts = [];

async function init() {
  initMotion();
  renderShell();
  renderBreadcrumbs(document.getElementById('breadcrumbs'), [
    { label: 'Home', href: 'index.html' },
    { label: 'Wishlist' }
  ]);

  try {
    allProducts = await getProducts();
  } catch (err) {
    console.error(err);
  }

  render();
  window.addEventListener('tt:wishlist-changed', render);

  document.getElementById('move-all-btn')?.addEventListener('click', () => {
    const ids = getWishlist();
    const items = allProducts.filter((p) => ids.includes(p.id));
    items.forEach((p) => addToCart(p, 1, getDefaultVariant(p)));
    showToast(`Added ${items.length} saved items to your cart!`, 'accent');
  });
}

function render() {
  const root = document.getElementById('wishlist-root');
  const moveAllBtn = document.getElementById('move-all-btn');
  const ids = getWishlist();
  const saved = allProducts.filter((p) => ids.includes(p.id));

  if (!saved.length) {
    if (moveAllBtn) moveAllBtn.hidden = true;
    root.innerHTML = renderEmptyState({
      title: 'No saved favorites yet',
      message: 'Heart your favorite outfits or snacks while browsing and they will appear right here.',
      ctaLabel: 'Browse Clothes',
      ctaHref: 'clothes.html',
      icon: 'heart'
    });
    scheduleScrollRefresh(80);
    return;
  }

  if (moveAllBtn) moveAllBtn.hidden = false;
  root.innerHTML = `<div class="product-grid" id="wish-grid">${saved.map((p) => renderProductCard(p, { lazy: false })).join('')}</div>`;
  const wishGrid = root.querySelector('#wish-grid');
  bindProductCardActions(wishGrid, () => allProducts);
  init3DTilt('.product-card', { maxTilt: 7, scale: 1.025, perspective: 1000, scope: wishGrid });
  scheduleScrollRefresh(80);
}

init();
