/* ═══════════════════════════════════════════════════════════════════
   UnderstandTech — Shared Components (Next.js routes)
   Injects nav and footer into every page.
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

const ROOT      = '/';
const PAGES     = '';
const LOGIN_URL = '/login';
const DASHBOARD_URL = '/dashboard';

function brandWordmark() {
  return `<span class="ut-brand-wordmark"><span class="ut-brand-primary">Understand</span><span class="ut-brand-tech">Tech</span></span>`;
}

function isAuthenticated(el) {
  return el?.getAttribute('data-authenticated') === 'true';
}

function accountNavItems(signedIn) {
  if (signedIn) {
    return `
    <li><a href="${DASHBOARD_URL}" class="ut-nav-login">Dashboard</a></li>
    <li><button type="button" class="ut-nav-cta ut-nav-sign-out" data-ut-sign-out>Sign out</button></li>`;
  }
  return `
    <li><a href="${LOGIN_URL}" class="ut-nav-login">Log In</a></li>
    <li><a href="${LOGIN_URL}" class="ut-nav-cta">Start Free Trial</a></li>`;
}

function accountFooterItems(signedIn) {
  if (signedIn) {
    return `
          <li><a href="${DASHBOARD_URL}">Dashboard</a></li>
          <li><button type="button" class="ut-footer-sign-out" data-ut-sign-out>Sign out</button></li>`;
  }
  return `
          <li><a href="${LOGIN_URL}">Log In</a></li>
          <li><a href="${LOGIN_URL}">Start Free Trial</a></li>`;
}

function buildNav(signedIn) {
  return `
<a class="skip-link" href="#main-content">Skip to main content</a>
<nav class="ut-nav" aria-label="Main navigation">
  <a href="${ROOT}" class="ut-nav-brand" aria-label="UnderstandTech home">
    <div class="ut-nav-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="#0B1F3A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/>
        <path d="M2 17l10 5 10-5"/>
        <path d="M2 12l10 5 10-5"/>
      </svg>
    </div>
    ${brandWordmark()}
  </a>

  <button class="ut-nav-toggle" aria-expanded="false" aria-controls="nav-links" aria-label="Toggle navigation">
    <svg class="icon-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <line x1="3" y1="6"  x2="21" y2="6"/>
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
    <svg class="icon-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="display:none">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6"  y1="6" x2="18" y2="18"/>
    </svg>
  </button>

  <ul class="ut-nav-links" id="nav-links" role="list">
    <li><a href="${ROOT}">Home</a></li>
    <li><a href="/ai-tutor">AI Tutor</a></li>
    <li><a href="/certification">Certification</a></li>
    <li><a href="/gamification">Gamification</a></li>
    <li><a href="/pricing">Pricing</a></li>
    <li><a href="/about">About</a></li>
    ${accountNavItems(signedIn)}
  </ul>
</nav>`;
}

function buildFooter(signedIn) {
  return `
<footer class="ut-footer" role="contentinfo">
  <div class="ut-container">
    <div class="ut-footer-grid">
      <div class="ut-footer-brand">
        <a href="${ROOT}" class="ut-nav-brand ut-footer-brand-link" style="display:inline-flex;margin-bottom:1rem;" aria-label="UnderstandTech home">
          <div class="ut-nav-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="#0B1F3A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          ${brandWordmark()}
        </a>
        <p>The AI-powered certification platform that turns complex technology into mastery — one adaptive lesson at a time. A Veteran Owned Small Business (VOSB).</p>
      </div>

      <div class="ut-footer-col">
        <h4>Platform</h4>
        <ul>
          <li><a href="/ai-tutor">AI Tutor</a></li>
          <li><a href="/certification">Certification</a></li>
          <li><a href="/gamification">Gamification</a></li>
          <li><a href="/pricing">Pricing</a></li>
        </ul>
      </div>

      <div class="ut-footer-col">
        <h4>Company</h4>
        <ul>
          <li><a href="/about">About</a></li>
          <li><a href="/about#team">Team</a></li>
          <li><a href="mailto:blog@understandtech.app">Blog</a></li>
          <li><a href="mailto:careers@understandtech.app?subject=Career%20Inquiry">Careers</a></li>
        </ul>
      </div>

      <div class="ut-footer-col">
        <h4>Account</h4>
        <ul>
${accountFooterItems(signedIn)}
          <li><a href="mailto:privacy@understandtech.app">Privacy Policy</a></li>
          <li><a href="mailto:legal@understandtech.app">Terms of Service</a></li>
        </ul>
      </div>
    </div>

    <div class="ut-footer-bottom">
      <span>&copy; 2026 AI Tech Pros, Inc. All rights reserved. A Veteran Owned Small Business.</span>
      <div style="display:flex;gap:1.5rem;">
        <a href="mailto:privacy@understandtech.app">Privacy</a>
        <a href="mailto:legal@understandtech.app">Terms</a>
        <a href="mailto:support@understandtech.app">Contact</a>
      </div>
    </div>
  </div>
</footer>`;
}

function bindSignOut() {
  document.querySelectorAll('[data-ut-sign-out]').forEach((btn) => {
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', async () => {
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Signing out…';
      try {
        const res = await fetch('/api/auth/logout', { method: 'POST' });
        if (!res.ok) throw new Error('logout failed');
        window.location.href = LOGIN_URL;
      } catch {
        btn.disabled = false;
        btn.textContent = label || 'Sign out';
      }
    });
  });
}

/* Inject into page (works if script loads after DOMContentLoaded) */
function injectChrome() {
  const navTarget = document.getElementById('ut-nav-placeholder');
  const signedIn = isAuthenticated(navTarget) || isAuthenticated(document.getElementById('ut-footer-placeholder'));
  if (navTarget) navTarget.outerHTML = buildNav(signedIn);

  const footerTarget = document.getElementById('ut-footer-placeholder');
  if (footerTarget) footerTarget.outerHTML = buildFooter(signedIn);

  bindSignOut();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectChrome);
} else {
  injectChrome();
}
