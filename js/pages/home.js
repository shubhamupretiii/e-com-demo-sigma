/* =========================================================
   Tote & Toast — Home Page Controller
   - Fullscreen realistic Laptop landing (NO navbar / bottom bar)
   - Scroll zooms straight through the screen, smoothly exposing
     the store hero, navbar, and mobile bottom navigation.
   - Everything below the fold renders immediately & calmly.
   ========================================================= */

import { getProducts } from '../data.js';
import {
  renderShell,
  renderProductSkeletons,
  renderProductCard,
  bindProductCardActions,
  showToast
} from '../components.js';
import {
  initMotion,
  init3DTilt,
  prefersReducedMotion,
  scheduleScrollRefresh,
  observeImagesForRefresh
} from '../motion.js';

let allProducts = [];

async function init() {
  initMotion();
  renderShell();

  const grid = document.getElementById('featured-grid');
  if (grid) {
    grid.innerHTML = renderProductSkeletons(8);
  }

  bindCouponButtons();
  initLaptopZoomIntro();

  // Tactile hover-only 3D tilt (desktop pointer devices only)
  init3DTilt('.hero-float', { maxTilt: 9, scale: 1.06, perspective: 800 });
  init3DTilt('.cat-card', { maxTilt: 6, scale: 1.015, perspective: 1200 });
  init3DTilt('.offer-card', { maxTilt: 6, scale: 1.02, perspective: 1000 });
  init3DTilt('.combo-banner__tile', { maxTilt: 8, scale: 1.03, perspective: 900 });

  try {
    allProducts = await getProducts();
    const featured = allProducts.filter((p) => p.isFeatured).slice(0, 8);
    if (grid) {
      grid.innerHTML = featured.map((p) => renderProductCard(p, { lazy: true })).join('');
      bindProductCardActions(grid, () => allProducts);
      observeImagesForRefresh(grid);
      init3DTilt('.product-card', { maxTilt: 7, scale: 1.025, perspective: 1000, scope: grid });
    }
    scheduleScrollRefresh(100);
  } catch (err) {
    console.error(err);
    if (grid) {
      grid.innerHTML = `<p class="muted">Could not load featured products. Make sure you are running on a local server.</p>`;
    }
  }
}

function bindCouponButtons() {
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.getAttribute('data-copy-code');
      try {
        await navigator.clipboard.writeText(code);
        showToast(`Copied ${code}! Apply it in your cart.`, 'accent');
      } catch {
        showToast(`Use code ${code} at checkout!`, 'accent');
      }
    });
  });
}

function initLaptopZoomIntro() {
  const section = document.getElementById('laptop-intro');
  const laptopLayer = document.getElementById('laptop-layer');
  const laptopRig = document.getElementById('laptop-rig');
  const laptopWelcome = document.getElementById('laptop-welcome');
  const brandTag = document.getElementById('laptop-brand-tag');
  const heroUnder = document.getElementById('hero-under');
  const scrollCue = document.getElementById('scroll-cue');

  if (!section || !laptopLayer || !laptopRig || !heroUnder) {
    document.body.classList.add('intro-revealed');
    return;
  }

  if (prefersReducedMotion() || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    document.body.classList.add('intro-revealed');
    laptopLayer.style.display = 'none';
    return;
  }

  const gsap = window.gsap;
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const targetScale = isMobile ? 4.8 : 5.6;

  // Initial pure-laptop state: NO navbar, NO bottom bar, hero tucked behind screen
  document.body.classList.remove('intro-revealed');
  gsap.set(heroUnder, { opacity: 0, scale: 0.90 });
  gsap.set(laptopRig, { scale: 1, y: 0 });
  gsap.set(laptopLayer, { opacity: 1 });
  if (laptopWelcome) gsap.set(laptopWelcome, { opacity: 1, scale: 1 });
  if (brandTag) gsap.set(brandTag, { opacity: 1, y: 0 });
  if (scrollCue) gsap.set(scrollCue, { opacity: 1, y: 0 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: isMobile ? '+=95%' : '+=125%',
      pin: true,
      scrub: 0.45,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const revealed = self.progress > 0.62;
        laptopLayer.style.pointerEvents = revealed ? 'none' : 'auto';
        heroUnder.style.pointerEvents = self.progress > 0.4 ? 'auto' : 'none';
        document.body.classList.toggle('intro-revealed', self.progress > 0.66);
      }
    }
  });

  // 1. Fade corner "Scroll to explore" cue & tiny top-left brand whisper immediately
  if (scrollCue) {
    tl.to(scrollCue, { opacity: 0, y: 18, duration: 0.16, ease: 'power1.out' }, 0);
  }
  if (brandTag) {
    tl.to(brandTag, { opacity: 0, y: -12, duration: 0.22, ease: 'power1.out' }, 0.04);
  }

  // 2. Smooth cinematic zoom straight through the laptop screen
  tl.to(laptopRig, {
    scale: targetScale,
    y: isMobile ? '3vh' : '5vh',
    duration: 0.72,
    ease: 'power2.in'
  }, 0);

  // 3. Welcome text lifts & dissolves as you enter the screen
  if (laptopWelcome) {
    tl.to(laptopWelcome, {
      opacity: 0,
      scale: 1.18,
      duration: 0.28,
      ease: 'power1.in'
    }, 0.16);
  }

  // 4. Reveal & settle the actual Tote & Toast hero underneath
  tl.to(heroUnder, {
    opacity: 1,
    scale: 1,
    duration: 0.36,
    ease: 'power2.out'
  }, 0.34);

  // 5. Fade the zoomed laptop bezel completely out to reveal site & chrome
  tl.to(laptopLayer, {
    opacity: 0,
    duration: 0.26,
    ease: 'power1.out'
  }, 0.46);
}

init();
