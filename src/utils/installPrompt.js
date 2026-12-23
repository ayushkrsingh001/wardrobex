/**
 * Early `beforeinstallprompt` capture & PWA environment detection.
 * Import this module once at the top of `src/main.jsx` before React mounts
 * so the browser's `beforeinstallprompt` event is never missed.
 */

const DISMISS_KEY = 'wardrobex-install-dismissed-at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

let deferredPrompt = null;
let installedState = detectStandalone();
const listeners = new Set();

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage errors in private/restricted contexts
  }
}

export function detectStandalone() {
  if (typeof window === 'undefined') return false;
  try {
    const mqStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches;
    const mqMinimal = window.matchMedia?.('(display-mode: minimal-ui)')?.matches;
    const iosStandalone = window.navigator?.standalone === true;
    return Boolean(mqStandalone || mqMinimal || iosStandalone);
  } catch {
    return false;
  }
}

export function detectIOS() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const platform = window.navigator.platform || '';
  const maxTouchPoints = window.navigator.maxTouchPoints || 0;
  const isIPhoneIPad = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOSMac = platform === 'MacIntel' && maxTouchPoints > 1;
  return isIPhoneIPad || isIPadOSMac;
}

export function detectInAppBrowser() {
  if (typeof window === 'undefined') return { isInApp: false, name: null };
  const ua = window.navigator.userAgent || '';
  if (/Instagram/i.test(ua)) return { isInApp: true, name: 'Instagram' };
  if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return { isInApp: true, name: 'Facebook' };
  if (/WhatsApp/i.test(ua)) return { isInApp: true, name: 'WhatsApp' };
  if (/Snapchat/i.test(ua)) return { isInApp: true, name: 'Snapchat' };
  if (/Line\//i.test(ua)) return { isInApp: true, name: 'Line' };
  if (/BytedanceWebview|TikTok/i.test(ua)) return { isInApp: true, name: 'TikTok' };
  if (/Twitter/i.test(ua)) return { isInApp: true, name: 'X / Twitter' };
  if (/\bwv\b/i.test(ua) && /Android/i.test(ua)) return { isInApp: true, name: 'in-app browser' };
  return { isInApp: false, name: null };
}

export function isHomeBannerDismissed() {
  const raw = safeGetStorage(DISMISS_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  if (!Number.isFinite(ts)) return false;
  return Date.now() - ts < DISMISS_COOLDOWN_MS;
}

export function dismissHomeBanner() {
  safeSetStorage(DISMISS_KEY, String(Date.now()));
  notify();
}

function notify() {
  const snapshot = getInstallSnapshot();
  listeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function getInstallSnapshot() {
  const { isInApp, name: inAppName } = detectInAppBrowser();
  const isIOS = detectIOS();
  return {
    canPrompt: Boolean(deferredPrompt) && !installedState,
    isInstalled: installedState,
    isIOS,
    isInApp,
    inAppName,
    dismissed: isHomeBannerDismissed(),
  };
}

export function subscribeInstallState(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Triggers the saved Chromium `beforeinstallprompt` once.
 * Returns 'accepted' | 'dismissed' | 'unavailable'.
 */
export async function triggerInstallPrompt() {
  if (!deferredPrompt) return 'unavailable';
  const promptEvent = deferredPrompt;
  // Each beforeinstallprompt event can only be used once.
  deferredPrompt = null;
  notify();

  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === 'accepted') {
      installedState = true;
      notify();
      return 'accepted';
    }
    return 'dismissed';
  } catch {
    return 'dismissed';
  }
}

// Register global listeners once as soon as this module loads.
if (typeof window !== 'undefined' && !window.__wxInstallListenersBound) {
  window.__wxInstallListenersBound = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedState = true;
    notify();
  });

  try {
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const handleMq = (ev) => {
      if (ev.matches) {
        installedState = true;
        deferredPrompt = null;
        notify();
      }
    };
    mq?.addEventListener?.('change', handleMq);
  } catch {
    // ignore older media query APIs
  }
}
