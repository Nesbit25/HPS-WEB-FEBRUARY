/**
 * Loads Google Tag Manager + GA4 (gtag.js) at app boot, and exposes helpers
 * to forward first-party events to Google. Everything no-ops safely until the
 * IDs in config/analytics.ts are set, so it's safe to ship before they exist.
 *
 * Protected pages (isProtectedPath in config/analytics.ts: patient intake
 * forms, admin, previews) are a hard stop. The Google scripts are not loaded
 * there, the helpers below send nothing from there, and Google's own
 * per-property kill switch stays on for as long as the visitor is on one.
 */
import {
  GA4_MEASUREMENT_ID,
  GTM_CONTAINER_ID,
  GA4_ENABLED,
  GTM_ENABLED,
  isProtectedPath,
} from '../config/analytics';

let initialized = false;
let tagsLoaded = false;

/**
 * Set Google's documented opt-out flag (window['ga-disable-<ID>']) to match
 * the current page, and report whether the page is protected. The flag covers
 * what the helpers below cannot: gtag calls made elsewhere in the app and
 * GA4's automatic events, for a visitor who reaches a protected page after
 * the tags already loaded on an earlier page.
 */
function syncProtection(): boolean {
  const blocked = isProtectedPath(window.location.pathname);
  (window as any)[`ga-disable-${GA4_MEASUREMENT_ID}`] = blocked;
  return blocked;
}

/** Inject GTM and GA4. Runs at most once, and never on a protected page. */
function loadGoogleTags(): void {
  if (tagsLoaded) return;
  tagsLoaded = true;

  const w = window as any;
  w.dataLayer = w.dataLayer || [];

  // ---- Google Tag Manager ----
  // Skipped if a static install snippet is ever put back in index.html, so
  // the container is never loaded twice.
  const gtmSnippetPresent = !!document.querySelector(
    'script[src*="googletagmanager.com/gtm.js"]',
  );
  if (GTM_ENABLED && !gtmSnippetPresent) {
    w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    const gtm = document.createElement('script');
    gtm.async = true;
    gtm.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
    document.head.appendChild(gtm);
  }

  // ---- GA4 via gtag.js ----
  if (GA4_ENABLED) {
    const ga = document.createElement('script');
    ga.async = true;
    ga.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
    document.head.appendChild(ga);

    w.gtag = w.gtag || function gtag() { w.dataLayer.push(arguments); };
    w.gtag('js', new Date());
    // We send page_view manually on each SPA route change (see useAnalytics).
    w.gtag('config', GA4_MEASUREMENT_ID, { send_page_view: false });
  }
}

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Re-check the page at the moment the URL changes on client-side
  // navigation, so the opt-out flag is already correct before anything
  // (including Google's own history listener) reacts to the new page.
  (['pushState', 'replaceState'] as const).forEach((method) => {
    const original = window.history[method];
    window.history[method] = function (
      this: History,
      ...args: Parameters<History['pushState']>
    ) {
      const result = original.apply(this, args);
      syncProtection();
      return result;
    };
  });
  window.addEventListener('popstate', syncProtection);

  if (!syncProtection()) loadGoogleTags();
}

/** True when the current page may send to Google. Loads the tags if needed. */
function canSend(): boolean {
  if (typeof window === 'undefined' || syncProtection()) return false;
  // A visitor who landed on a protected page has now moved to a public one.
  if (initialized) loadGoogleTags();
  return true;
}

/**
 * Forward a custom event to GA4 + the GTM dataLayer. No-op until tags load,
 * and always a no-op on protected pages. Never pass form values, names,
 * contact details or the chosen procedure in params.
 */
export function trackGA(event: string, params: Record<string, any> = {}): void {
  if (!canSend()) return;
  const w = window as any;
  if (typeof w.gtag === 'function') w.gtag('event', event, params);
  if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...params });
}

/** Send an SPA page_view to GA4 + the dataLayer. No-op on protected pages. */
export function trackGAPageView(path: string, title?: string): void {
  if (!canSend()) return;
  const w = window as any;
  const payload = {
    page_path: path,
    page_location: window.location.href,
    page_title: title || document.title,
  };
  if (typeof w.gtag === 'function') w.gtag('event', 'page_view', payload);
  if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event: 'page_view', ...payload });
}
