/**
 * Public address of the site, used for canonical URLs, the sitemap and share
 * images. Set NEXT_PUBLIC_SITE_URL in Vercel once the domain is live; the
 * fallback is the planned domain (rcintel.studio, not registered yet).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://rcintel.studio").replace(/\/$/, "");
