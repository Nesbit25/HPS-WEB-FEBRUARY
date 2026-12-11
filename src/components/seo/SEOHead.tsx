import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogType?: string;
  ogImage?: string;
  schemaMarkup?: any;
}

export function SEOHead({
  title,
  description,
  keywords,
  canonical,
  ogType = 'website',
  ogImage,
  schemaMarkup
}: SEOHeadProps) {
  // Google shows roughly 60 characters of a title. Add the brand suffix only
  // when it fits; otherwise the page title stands alone.
  const BRAND_SUFFIX = ' | Hanemann Plastic Surgery';
  const fullTitle =
    title.includes('Hanemann Plastic Surgery') || (title + BRAND_SUFFIX).length > 60
      ? title
      : `${title}${BRAND_SUFFIX}`;

  // Google shows roughly 155-160 characters of a description. Trim longer
  // ones (e.g. imported blog excerpts) at a word boundary.
  const MAX_DESC = 158;
  const metaDescription =
    description && description.length > MAX_DESC
      ? `${description.slice(0, MAX_DESC - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.-]+$/, '')}…`
      : description;

  const PRODUCTION_ORIGIN = 'https://www.hanemannplasticsurgery.com';
  // Canonical and share URLs always point at the production www domain, so
  // preview deployments never claim to be the main site.
  const runtimeOrigin = PRODUCTION_ORIGIN;
  const runtimePath =
    canonical ??
    (typeof window !== 'undefined' && window.location?.pathname
      ? window.location.pathname
      : '/');
  const fullCanonical = `${runtimeOrigin}${runtimePath}`;
  // Default share image — a real hero photo (the previous /og-image.jpg never
  // existed, so social previews had a broken image). Pages can pass their own.
  const resolvedOgImage = ogImage ?? `${runtimeOrigin}/images/hero/desktop/hero-slide-1.jpg`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={fullCanonical} />

      {/* Open Graph Tags */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:image" content={resolvedOgImage} />
      <meta property="og:site_name" content="Hanemann Plastic Surgery" />

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={resolvedOgImage} />

      {/* Medical/Health Specific */}
      <meta name="application-name" content="Hanemann Plastic Surgery" />
      <meta name="author" content="Dr. Michael Hanemann, Board-Certified Plastic Surgeon" />
      
      {/* Mobile Meta Tags */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#1a1f2e" />

      {/* Schema Markup if provided */}
      {schemaMarkup && (
        <script type="application/ld+json">
          {JSON.stringify(schemaMarkup)}
        </script>
      )}
    </Helmet>
  );
}
