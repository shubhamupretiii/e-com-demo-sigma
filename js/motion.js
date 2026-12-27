/* =========================================================
   Tote & Toast — Smoothness & 3D Scroll Engine
   - Single loop: Lenis driven exclusively by gsap.ticker
   - Strictly animates transform & opacity only
   - Reversible / scrubbed ScrollTriggers
   - Respects prefers-reduced-motion & mobile native touch
   ========================================================= */

let lenisInstance = null;
let refreshTimer = null;
let scrollLockCount = 0;

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isMobileViewport() {
  return window.matchMedia('(max-width: 767px)').matches;
}

export function initMotion() {
  // Block iOS Safari pinch-zoom gesture & multi-touch zoom for app-like mobile feel
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  const hasGsap = typeof window.gsap !== 'undefined';
  const hasST = typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  if (hasGsap && hasST) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }

  if (prefersReducedMotion()) {
    return { lenis: null, gsap: window.gsap || null, ScrollTrigger: window.ScrollTrigger || null };
  }

  // Native touch scrolling on mobile; Lenis smooth scroll on desktop/pointer devices
  if (hasLenis && hasGsap && hasST && !isMobileViewport()) {
    lenisInstance = new window.Lenis({
      autoRaf: false,
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2
    });

    lenisInstance.on('scroll', window.ScrollTrigger.update);

    window.gsap.ticker.add((time) => {
      if (lenisInstance) {
        lenisInstance.raf(time * 1000);
      }
    });
    window.gsap.ticker.lagSmoothing(0);
  }

  // Refresh after fonts & initial load
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => scheduleScrollRefresh(60));
  }
  window.addEventListener('load', () => scheduleScrollRefresh(80));
  window.addEventListener('orientationchange', () => scheduleScrollRefresh(200));

  // If viewport shrinks to mobile or grows to desktop across breakpoint, ensure scroll isn't stuck
  const mq = window.matchMedia('(max-width: 767px)');
  mq.addEventListener('change', () => {
    if (scrollLockCount > 0) {
      forceUnlockScroll();
    }
    scheduleScrollRefresh(150);
  });

  // Back/forward cache safety
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      forceUnlockScroll();
      scheduleScrollRefresh(100);
    }
  });

  return {
    lenis: lenisInstance,
    gsap: window.gsap || null,
    ScrollTrigger: window.ScrollTrigger || null
  };
}

export function getLenis() {
  return lenisInstance;
}

export function lockScroll() {
  scrollLockCount += 1;
  document.body.classList.add('scroll-locked');
  if (lenisInstance) {
    lenisInstance.stop();
  }
}

export function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.classList.remove('scroll-locked');
    if (lenisInstance) {
      lenisInstance.start();
    }
  }
}

export function forceUnlockScroll() {
  scrollLockCount = 0;
  document.body.classList.remove('scroll-locked');
  if (lenisInstance) {
    lenisInstance.start();
  }
}

export function scheduleScrollRefresh(delay = 100) {
  if (typeof window.ScrollTrigger === 'undefined') return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    if (lenisInstance) lenisInstance.resize();
    window.ScrollTrigger.refresh(true);
  }, delay);
}

export function observeImagesForRefresh(container) {
  if (!container) return;
  const imgs = container.querySelectorAll('img');
  imgs.forEach((img) => {
    if (img.complete) return;
    img.addEventListener('load', () => scheduleScrollRefresh(80), { once: true });
    img.addEventListener('error', () => scheduleScrollRefresh(80), { once: true });
  });
}

/**
 * Light reversible reveal for inner pages (shopping, cart, info)
 * Uses fromTo with safe end state so fast scrolling never traps opacity at 0
 */
export function initLightReveals(selector = '[data-reveal]') {
  if (prefersReducedMotion() || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    return;
  }
  const nodes = document.querySelectorAll(selector);
  if (!nodes.length) return;

  const gsap = window.gsap;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    // Skip animating elements already in or above initial viewport on reload mid-page
    if (rect.top < window.innerHeight * 0.92) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform' });
      return;
    }
    gsap.fromTo(
      el,
      { opacity: 0.35, y: 20, rotateX: 8, transformPerspective: 900 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.52,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          end: 'top 62%',
          toggleActions: 'play none none reverse',
          invalidateOnRefresh: true
        }
      }
    );
  });
}

/**
 * Interactive 3D hover tilt with smooth GSAP quickTo interpolation
 * and GPU-only specular glare layer (transform + opacity only).
 * Automatically disabled on touch-only devices & prefers-reduced-motion.
 */
export function init3DTilt(target, {
  maxTilt = 8,
  scale = 1.03,
  perspective = 1000,
  glare = true,
  scope = document
} = {}) {
  if (prefersReducedMotion() || typeof window.gsap === 'undefined') return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const gsap = window.gsap;
  const elements = typeof target === 'string'
    ? scope.querySelectorAll(target)
    : target instanceof NodeList || Array.isArray(target)
      ? target
      : [target];

  elements.forEach((el) => {
    if (!el || el.dataset.tiltReady === '1') return;
    el.dataset.tiltReady = '1';

    let glareEl = null;
    if (glare) {
      glareEl = document.createElement('span');
      glareEl.className = 'tilt-glare';
      glareEl.setAttribute('aria-hidden', 'true');
      el.appendChild(glareEl);
    }

    const rX = gsap.quickTo(el, 'rotationX', { duration: 0.34, ease: 'power2.out' });
    const rY = gsap.quickTo(el, 'rotationY', { duration: 0.34, ease: 'power2.out' });
    const sc = gsap.quickTo(el, 'scale', { duration: 0.34, ease: 'power2.out' });
    const gX = glareEl ? gsap.quickTo(glareEl, 'x', { duration: 0.28, ease: 'power2.out' }) : null;
    const gY = glareEl ? gsap.quickTo(glareEl, 'y', { duration: 0.28, ease: 'power2.out' }) : null;

    gsap.set(el, { transformPerspective: perspective });

    el.addEventListener('pointerenter', () => {
      sc(scale);
      if (glareEl) gsap.to(glareEl, { opacity: 1, duration: 0.22, ease: 'power1.out' });
    }, { passive: true });

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rY(nx * maxTilt * 2);
      rX(-ny * maxTilt * 2);
      if (gX && gY) {
        gX(nx * rect.width * 0.45);
        gY(ny * rect.height * 0.45);
      }
    }, { passive: true });

    el.addEventListener('pointerleave', () => {
      rX(0);
      rY(0);
      sc(1);
      if (glareEl) {
        gsap.to(glareEl, { opacity: 0, duration: 0.28, ease: 'power1.out' });
      }
    }, { passive: true });
  });
}

/**
 * Light scrubbed 3D tilt-in for catalog & search product cards
 */
export function initCatalog3DScroll(grid) {
  if (!grid || prefersReducedMotion() || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    return;
  }
  const gsap = window.gsap;
  const isMobile = isMobileViewport();
  const cards = grid.querySelectorAll('.product-card');
  cards.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      gsap.set(card, { opacity: 1, y: 0, rotateX: 0, clearProps: 'transform' });
      return;
    }
    gsap.fromTo(
      card,
      {
        opacity: 0.55,
        y: isMobile ? 16 : 26,
        rotateX: isMobile ? 0 : 12,
        rotateY: isMobile ? 0 : (i % 3 === 0 ? -4 : i % 3 === 2 ? 4 : 0),
        transformPerspective: 1000
      },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.48,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: card,
          start: 'top 95%',
          end: 'top 66%',
          toggleActions: 'play none none reverse',
          invalidateOnRefresh: true
        }
      }
    );
  });
}
