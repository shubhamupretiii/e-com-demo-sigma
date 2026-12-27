/* =========================================================
   Tote & Toast — Info Pages Controller (About, Contact, FAQ, Policies, 404)
   ========================================================= */

import { escapeHTML } from '../config.js';
import { getFaqs } from '../data.js';
import { renderShell, renderBreadcrumbs, showToast, ICONS } from '../components.js';
import { initMotion, scheduleScrollRefresh } from '../motion.js';

async function init() {
  initMotion();
  renderShell();

  const page = document.body.getAttribute('data-info-page') || '';
  const bcHost = document.getElementById('breadcrumbs');
  const labels = {
    about: 'About Us',
    contact: 'Contact',
    faq: 'FAQ',
    policies: 'Policies'
  };
  if (bcHost && labels[page]) {
    renderBreadcrumbs(bcHost, [
      { label: 'Home', href: 'index.html' },
      { label: labels[page] }
    ]);
  }

  if (page === 'contact') initContact();
  if (page === 'faq') await initFaq();
}

function initContact() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    const errs = {};
    if (name.length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address.';
    if (message.length < 8) errs.message = 'Please add a short message (8+ chars).';

    form.querySelectorAll('[data-err]').forEach((el) => {
      const k = el.getAttribute('data-err');
      el.textContent = errs[k] || '';
      el.closest('.field')?.classList.toggle('has-error', Boolean(errs[k]));
    });

    if (Object.keys(errs).length > 0) return;

    form.reset();
    showToast('Message received! (demo confirmation)', 'accent');
  });
}

async function initFaq() {
  const catHost = document.getElementById('faq-cats');
  const listHost = document.getElementById('faq-list');
  if (!listHost) return;

  let faqs = [];
  try {
    faqs = await getFaqs();
  } catch (err) {
    console.error(err);
    listHost.innerHTML = `<p class="muted">Could not load FAQs. Run on a local server.</p>`;
    return;
  }

  const cats = ['All', ...new Set(faqs.map((f) => f.category))];
  let active = 'All';

  const draw = () => {
    catHost.innerHTML = cats
      .map(
        (c) => `<button class="chip ${active === c ? 'is-active' : ''}" type="button" data-faq-cat="${escapeHTML(c)}">${escapeHTML(c)}</button>`
      )
      .join('');

    catHost.querySelectorAll('[data-faq-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        active = btn.getAttribute('data-faq-cat');
        draw();
      });
    });

    const filtered = active === 'All' ? faqs : faqs.filter((f) => f.category === active);
    listHost.innerHTML = filtered
      .map(
        (item, idx) => `
        <div class="accordion-item ${idx === 0 ? 'is-open' : ''}">
          <button class="accordion-item__btn" type="button" aria-expanded="${idx === 0}">
            <span>${escapeHTML(item.question)}</span>
            <span class="accordion-item__chevron">${ICONS.chevronDown}</span>
          </button>
          <div class="accordion-item__panel" ${idx === 0 ? '' : 'hidden'}>
            ${escapeHTML(item.answer)}
          </div>
        </div>`
      )
      .join('');

    listHost.querySelectorAll('.accordion-item__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.accordion-item');
        const panel = item.querySelector('.accordion-item__panel');
        const open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
        scheduleScrollRefresh(80);
      });
    });

    scheduleScrollRefresh(80);
  };

  draw();
}

init();
