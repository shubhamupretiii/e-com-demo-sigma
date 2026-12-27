# Tote & Toast — Multipage Clothes & Grocery Store (Frontend Demo)

A playful, mobile-first, multipage frontend-only e-commerce storefront for **Tote & Toast**, selling everyday clothes and fresh groceries in one combined tote.

No backend, no build step, and no real payments — cart, wishlist, coupons, demo login state, and last order confirmation all persist in `localStorage`.

---

## Features

- **15 Pages:**
  1. `index.html` — 3D layered hero with floating clothes & grocery items, rotating category showcase, tilt-in featured products, copyable demo coupons
  2. `clothes.html` — Men, Women, Kids filters; size, colour swatches, price slider, sale filter, sorting; mobile bottom-sheet filters
  3. `grocery.html` — Fruits, Vegetables, Dairy, Snacks, Staples; organic & price filters; inline **quantity stepper** synced live with the cart
  4. `product.html?id=` — Gallery view switcher, price & compare-at badge, size/colour or weight selectors, quantity stepper, Add to Cart, wishlist toggle, accordion details, related items
  5. `search.html?q=` — Instant catalog search with aisle/price/sale filters, sort, and friendly empty state
  6. `cart.html` — Free-shipping progress meter, quantity steppers, item removal, demo coupon validation, price summary
  7. `checkout.html` — Validated address form, delivery slot selector, demo payment options (no real charges)
  8. `order-success.html` — Demo receipt with generated order ID, delivery window, itemized summary, and print option
  9. `wishlist.html` — Saved favorites grid, Move All to Cart, remove toggle
  10. `login.html` — Tabbed Log In / Sign Up UI only with password visibility toggle & local demo greeting
  11. `about.html` — Story & values
  12. `contact.html` — Hours, contact info, validated demo message form
  13. `faq.html` — Category-filtered accessible accordion
  14. `policies.html` — Shipping, freshness, returns, privacy & demo terms
  15. `404.html` — Friendly fallback page

- **Motion & Smoothness:**
  - Vendored **GSAP 3.12.5**, **ScrollTrigger**, and **Lenis 1.1.18** under `assets/vendor/` (works offline!).
  - Single animation loop: Lenis is driven directly from `gsap.ticker` on desktop; native touch scrolling stays enabled on mobile.
  - Strictly animates `transform` and `opacity`.
  - All scroll animations are scrubbed or reversible and respect `prefers-reduced-motion`.
  - Background scroll is locked cleanly when mobile menu or filter drawers open.
  - `ScrollTrigger.refresh()` runs after dynamic renders, filter updates, and image loads.

- **Design System:**
  - Cream (`#FFF4DC`), Off-white (`#FAF8F2`), Red (`#C62828`), Charcoal text (`#2B2626`), Silver (`#C0C4CC` — borders & decoration only, never text)
  - Fonts: **Fredoka** (headings & buttons) + **Nunito** (body text)
  - 24 bespoke SVG product illustrations + 2 category banners + 1 hero centerpiece in `/assets/`

---

## Run Locally

Because this site uses ES modules (`type="module"`) and `fetch('data/products.json')`, open it through a local HTTP server (not `file://`).

### Option 1: Python
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`.

### Option 2: Node (`npx serve`)
```bash
npx serve -l 8080
```
Then visit `http://localhost:8080`.

---

## Demo Coupon Codes

| Code | Effect |
|---|---|
| `WELCOME10` | 10% off entire order |
| `FRESH20` | 20% off grocery items (₹300+ min subtotal) |
| `TOTE200` | ₹200 off orders of ₹1,999 or more |
| `FREESHIP` | Free standard delivery on any order |

---

## Rename the Store

Update `STORE_CONFIG.name` in `js/config.js` and the brand `<title>` / text in HTML files if you'd like to swap **Tote & Toast** for your own store name.
