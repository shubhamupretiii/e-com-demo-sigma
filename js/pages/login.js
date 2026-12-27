/* =========================================================
   Tote & Toast — Login / Signup UI Only Controller
   ========================================================= */

import { escapeHTML } from '../config.js';
import { getDemoUser, setDemoUser } from '../store.js';
import { renderShell, renderBreadcrumbs, showToast } from '../components.js';
import { initMotion } from '../motion.js';

let mode = 'login';

function init() {
  initMotion();
  renderShell();
  renderBreadcrumbs(document.getElementById('breadcrumbs'), [
    { label: 'Home', href: 'index.html' },
    { label: 'Account' }
  ]);
  render();
  window.addEventListener('tt:user-changed', render);
}

function render() {
  const root = document.getElementById('auth-root');
  const user = getDemoUser();

  if (user) {
    root.innerHTML = `
      <div class="auth-card" style="text-align:center;">
        <span class="badge badge--green" style="margin-bottom:12px;">Demo Signed In</span>
        <h1>Welcome back, ${escapeHTML(user.name)}!</h1>
        <p class="muted">${escapeHTML(user.email)}</p>
        <p class="demo-note">This is a UI-only demo session saved in localStorage. No passwords are stored or verified.</p>
        <div style="display:flex; flex-direction:column; gap:10px; margin-top:20px;">
          <a class="btn btn--primary btn--block" href="index.html">Start Shopping</a>
          <a class="btn btn--cream btn--block" href="wishlist.html">View Saved Favorites</a>
          <button class="btn btn--outline btn--block" type="button" id="logout-btn">Sign Out (Demo)</button>
        </div>
      </div>
    `;
    root.querySelector('#logout-btn')?.addEventListener('click', () => {
      setDemoUser(null);
      showToast('Signed out of demo account.');
    });
    return;
  }

  root.innerHTML = `
    <div class="auth-card">
      <div class="auth-tabs" role="tablist" aria-label="Account options">
        <button class="auth-tab ${mode === 'login' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'login'}" data-mode="login">Log In</button>
        <button class="auth-tab ${mode === 'signup' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'signup'}" data-mode="signup">Sign Up</button>
      </div>

      <h1 style="font-size:1.7rem; margin-bottom:6px;">${mode === 'login' ? 'Welcome back!' : 'Create your tote account'}</h1>
      <p class="muted" style="font-size:0.94rem; margin-bottom:18px;">
        ${mode === 'login' ? 'Log in to preview how your account greets you across pages.' : 'Sign up in seconds — UI only with zero emails sent.'}
      </p>

      <form id="auth-form" style="display:flex; flex-direction:column; gap:14px;" novalidate>
        ${
          mode === 'signup'
            ? `<div class="field">
                <label class="field__label" for="auth-name">First Name</label>
                <input class="field__input" id="auth-name" name="name" type="text" placeholder="Maya" required>
                <span class="field__error" data-err="name"></span>
              </div>`
            : ''
        }
        <div class="field">
          <label class="field__label" for="auth-email">Email Address</label>
          <input class="field__input" id="auth-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
          <span class="field__error" data-err="email"></span>
        </div>
        <div class="field">
          <label class="field__label" for="auth-pw">Password</label>
          <div class="pw-wrap">
            <input class="field__input" id="auth-pw" name="password" type="password" placeholder="••••••••" required>
            <button class="pw-toggle" type="button" id="pw-toggle" aria-label="Show password">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
          <span class="field__error" data-err="password"></span>
        </div>
        <button class="btn btn--primary btn--lg btn--block" type="submit" style="margin-top:4px;">
          ${mode === 'login' ? 'Log In (Demo)' : 'Create Demo Account'}
        </button>
      </form>

      <div class="demo-note">
        <strong>UI-only notice:</strong> This form does not connect to a backend or authenticate real accounts. Any valid email and 4+ character password demonstrates the logged-in state locally.
      </div>
    </div>
  `;

  root.querySelectorAll('[data-mode]').forEach((tab) => {
    tab.addEventListener('click', () => {
      mode = tab.getAttribute('data-mode');
      render();
    });
  });

  const pwToggle = root.querySelector('#pw-toggle');
  const pwInput = root.querySelector('#auth-pw');
  pwToggle?.addEventListener('click', () => {
    const show = pwInput.type === 'password';
    pwInput.type = show ? 'text' : 'password';
    pwToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  root.querySelector('#auth-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = form.email.value.trim();
    const password = form.password.value;
    const name = mode === 'signup' ? form.name.value.trim() : email.split('@')[0];

    const errs = {};
    if (mode === 'signup' && name.length < 2) errs.name = 'Enter your first name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address.';
    if (password.length < 4) errs.password = 'Use at least 4 characters for the demo.';

    form.querySelectorAll('[data-err]').forEach((el) => {
      const k = el.getAttribute('data-err');
      el.textContent = errs[k] || '';
      el.closest('.field')?.classList.toggle('has-error', Boolean(errs[k]));
    });

    if (Object.keys(errs).length > 0) return;

    const cleanName = name.charAt(0).toUpperCase() + name.slice(1);
    setDemoUser({ name: cleanName, email });
    showToast(`Welcome, ${cleanName}! (demo login)`, 'accent');
  });
}

init();
