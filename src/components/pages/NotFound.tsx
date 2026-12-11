import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SEOHead } from '../seo/SEOHead';

interface NotFoundProps {
  onNavigate: (page: string) => void;
}

// Shown for any address the site doesn't have. The noindex tag keeps these
// out of Google instead of letting them pose as copies of the home page.
export function NotFound({ onNavigate }: NotFoundProps) {
  return (
    <div className="min-h-[70vh] bg-[#1a1f2e] flex items-center">
      <SEOHead
        title="Page Not Found"
        description="The page you were looking for isn't here. Visit our home page or contact Hanemann Plastic Surgery in Baton Rouge, LA."
      />
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="container mx-auto px-6 pt-48 pb-24 text-center">
        <h1 className="text-white text-3xl md:text-5xl font-light tracking-wide mb-6">Page Not Found</h1>
        <p className="text-gray-300 mb-10">
          The page you were looking for has moved or no longer exists.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => onNavigate('Home')}
            className="rounded-full bg-[#c9b896] text-[#1a1f2e] px-8 py-3 hover:bg-[#b8976a] transition-colors"
          >
            Back to Home
          </button>
          <button
            onClick={() => onNavigate('Contact')}
            className="rounded-full border border-[#c9b896] text-[#c9b896] px-8 py-3 hover:bg-[#c9b896] hover:text-[#1a1f2e] transition-colors"
          >
            Contact Us
          </button>
        </div>
      </div>
    </div>
  );
}
