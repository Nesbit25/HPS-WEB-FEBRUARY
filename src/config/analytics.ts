/**
 * Google Analytics 4 + Google Tag Manager configuration.
 *
 * These IDs are PUBLIC (they ship in the page), so they can live in code or in
 * Vercel env vars. To activate tracking, set EITHER:
 *   - Vercel env vars  VITE_GA4_MEASUREMENT_ID  and  VITE_GTM_CONTAINER_ID, or
 *   - the fallback constants below.
 *
 * GA4 Measurement ID format: G-XXXXXXXXXX   (GA4 → Admin → Data Streams → Web)
 * GTM Container ID format:    GTM-XXXXXXX    (Tag Manager → top of workspace)
 *
 * NOTE: GA4 is loaded directly via gtag (see utils/initAnalytics.ts). Do NOT
 * also add a GA4 Configuration tag inside GTM, or page views double-count.
 */
const ENV = import.meta.env as Record<string, string | undefined>;

export const GA4_MEASUREMENT_ID = ENV.VITE_GA4_MEASUREMENT_ID || 'G-H5JT171977'; // GA4 web stream
export const GTM_CONTAINER_ID = ENV.VITE_GTM_CONTAINER_ID || 'GTM-PTLHWBTT'; // HPS web container (loaded by utils/initAnalytics.ts)

export const GA4_ENABLED = /^G-[A-Z0-9]+$/i.test(GA4_MEASUREMENT_ID);
export const GTM_ENABLED = /^GTM-[A-Z0-9]+$/i.test(GTM_CONTAINER_ID);

/**
 * Protected pages: patient intake forms, the admin area, internal previews,
 * and the future patient portal. These pages handle (or sit next to) patient
 * health information, so Google tags must never load on them or receive
 * anything from them, whatever the visitor's consent choice. This is the ONE
 * list that decides it; add any new patient-facing route here.
 */
const PROTECTED_PATH = /^\/(patient-forms|admin|preview-hero|portal)(\/|$)/i;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH.test(pathname);
}
