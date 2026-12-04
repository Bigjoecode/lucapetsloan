/*
 * Native extras for the LucaPet Loan iOS / Android apps.
 * Bundled by `npm run bridge` into ../assets/js/native.js, which the website
 * loads only inside the app (see in_app() in includes/functions.php).
 *
 *  - Face ID / fingerprint unlock when the app opens or comes back after a while
 *  - Android back button: close a dialog, go back, or leave the app
 *  - Links to other websites open in the phone's browser, not inside the app
 */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Preferences } from '@capacitor/preferences';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

const OWN_HOSTS = ['lucapetsloan.com', 'www.lucapetsloan.com'];
const PAY_HOSTS = /(^|\.)flutterwave\.com$/;   // card payments finish inside the app, then come back
const LOCK_AFTER_MS = 60 * 1000;               // ask again after a minute in the background
const PREF = 'lp_biometric';

if (Capacitor.isNativePlatform()) {
  start();
}

function signedIn() {
  return document.body.classList.contains('area-app');
}

async function bioEnabled() {
  try { return (await Preferences.get({ key: PREF })).value === '1'; } catch (_) { return false; }
}

async function bioInfo() {
  try {
    const r = await BiometricAuth.checkBiometry();
    const names = { 1: 'Touch ID', 2: 'Face ID', 3: 'fingerprint', 4: 'face unlock', 5: 'iris unlock' };
    return { ok: !!r.isAvailable, name: names[r.biometryType] || 'fingerprint' };
  } catch (_) {
    return { ok: false, name: 'fingerprint' };
  }
}

async function ask(reason) {
  await BiometricAuth.authenticate({
    reason,
    cancelTitle: 'Cancel',
    allowDeviceCredential: true,
    iosFallbackTitle: 'Use passcode',
    androidTitle: 'Unlock LucaPet Loan',
    androidSubtitle: reason,
    androidConfirmationRequired: false,
  });
}

/* ---------- Lock screen ---------- */
let locking = false;
function overlay() {
  let o = document.getElementById('lp-lock');
  if (o) return o;
  o = document.createElement('div');
  o.id = 'lp-lock';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', 'Unlock LucaPet Loan');
  o.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0b4f3c;color:#eafff6;display:grid;place-items:center;text-align:center;padding:24px;font-family:inherit';
  o.innerHTML = '<div><svg width="72" height="72" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#0e7a55"/><path d="M17 13 V47 H33" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 51 V18" fill="none" stroke="#6ee7b7" stroke-width="7" stroke-linecap="round"/><circle cx="37" cy="26" r="11" fill="#f3c24f"/><circle cx="37" cy="26" r="4.2" fill="#0b4f3c"/></svg>'
    + '<h2 style="margin:18px 0 6px;font-size:1.3rem">LucaPet Loan is locked</h2>'
    + '<p data-msg style="margin:0 0 22px;color:#b9e3d3">Unlock to see your account.</p>'
    + '<button type="button" data-unlock style="background:#fbd77e;color:#0b4f3c;border:0;border-radius:14px;padding:14px 28px;font-weight:700;font-size:1rem;display:block;margin:0 auto 14px">Unlock</button>'
    + '<a href="/logout" style="color:#b9e3d3">Sign out instead</a></div>';
  document.body.appendChild(o);
  o.querySelector('[data-unlock]').addEventListener('click', () => lock(true));
  return o;
}

async function lock(force) {
  if (locking || !signedIn() || !(await bioEnabled())) return;
  const info = await bioInfo();
  if (!info.ok) return;                       // biometrics removed from the phone: don't lock people out
  locking = true;
  const o = overlay();
  try {
    await ask('Unlock with ' + info.name);
    o.remove();
    sessionStorage.setItem('lp_unlocked', String(Date.now()));
  } catch (_) {
    o.querySelector('[data-msg]').textContent = 'Not unlocked. Tap Unlock to try again.';
  } finally {
    locking = false;
  }
}

/* ---------- Settings switch on the Profile page ---------- */
async function wireSwitch() {
  const box = document.getElementById('bio-setting');
  if (!box) return;
  const info = await bioInfo();
  if (!info.ok) {
    box.querySelector('[data-bio-note]').textContent = 'Set up Face ID, Touch ID or a fingerprint in your phone settings to use this.';
    return;
  }
  box.hidden = false;
  box.querySelectorAll('[data-bio-name]').forEach((n) => { n.textContent = info.name; });
  const input = box.querySelector('input[type=checkbox]');
  input.disabled = false;
  input.checked = await bioEnabled();
  input.addEventListener('change', async () => {
    if (input.checked) {
      try {
        await ask('Turn on ' + info.name + ' unlock');
        await Preferences.set({ key: PREF, value: '1' });
        sessionStorage.setItem('lp_unlocked', String(Date.now()));
      } catch (_) {
        input.checked = false;
      }
    } else {
      await Preferences.set({ key: PREF, value: '0' });
    }
  });
}

/* ---------- Links ---------- */
function wireLinks() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    let url;
    try { url = new URL(a.href, location.href); } catch (_) { return; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;   // tel:, mailto:, whatsapp: are handled by the phone
    if (OWN_HOSTS.includes(url.hostname) || PAY_HOSTS.test(url.hostname)) {
      if (a.target === '_blank') { e.preventDefault(); location.href = url.href; }
      return;
    }
    e.preventDefault();
    Browser.open({ url: url.href, presentationStyle: 'popover' });
  }, true);
}

/* ---------- Android back button ---------- */
function wireBack() {
  App.addListener('backButton', ({ canGoBack }) => {
    const open = document.querySelector('dialog[open]');
    if (open) { open.close(); return; }
    const lockShown = document.getElementById('lp-lock');
    if (lockShown) { App.minimizeApp(); return; }
    if (canGoBack && !/\/(dashboard|login)(\?|$)/.test(location.pathname + location.search)) { history.back(); return; }
    App.minimizeApp();
  });
}

function start() {
  document.documentElement.classList.add('in-native-app', 'platform-' + Capacitor.getPlatform());
  wireLinks();
  wireBack();
  const ready = () => {
    wireSwitch();
    // Just signed in with password, email code and PIN: no need to ask again.
    if (/\/login/.test(document.referrer)) sessionStorage.setItem('lp_unlocked', String(Date.now()));
    // Cold start: lock once per app launch (sessionStorage is cleared when the app is closed).
    if (!sessionStorage.getItem('lp_unlocked')) lock(false);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();

  let hiddenAt = 0;
  App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS) lock(false);
  });
}
