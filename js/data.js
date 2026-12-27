/* =========================================================
   Tote & Toast — Data Loader & Filtering Utilities
   ========================================================= */

let cachedCatalog = null;

export async function loadCatalog() {
  if (cachedCatalog) return cachedCatalog;
  const res = await fetch('data/products.json', { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to load catalog (${res.status})`);
  }
  cachedCatalog = await res.json();
  return cachedCatalog;
}

export async function getProducts() {
  const data = await loadCatalog();
  return data.products || [];
}

export async function getProductById(id) {
  const products = await getProducts();
  return products.find((p) => p.id === id) || null;
}

export async function getCoupons() {
  const data = await loadCatalog();
  return data.coupons || [];
}

export async function getFaqs() {
  const data = await loadCatalog();
  return data.faqs || [];
}

export function sortProducts(products, sortKey = 'featured') {
  const list = [...products];
  switch (sortKey) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'rating':
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'newest':
      return list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.rating - a.rating);
    case 'featured':
    default:
      return list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating);
  }
}

export function searchProducts(products, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [...products];
  const terms = q.split(/\s+/).filter(Boolean);
  return products.filter((p) => {
    const haystack = [
      p.name,
      p.category,
      p.subcategory,
      p.shortDescription,
      p.description,
      ...(p.tags || [])
    ].join(' ').toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function getRelatedProducts(products, current, limit = 4) {
  if (!current) return products.slice(0, limit);
  const sameSub = products.filter((p) => p.id !== current.id && p.subcategory === current.subcategory);
  const sameCat = products.filter((p) => p.id !== current.id && p.category === current.category && p.subcategory !== current.subcategory);
  const other = products.filter((p) => p.id !== current.id && p.category !== current.category);
  return [...sameSub, ...sameCat, ...other].slice(0, limit);
}
