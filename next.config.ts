import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 90 is for large screenshots shown near their native width (case pages).
  images: { qualities: [75, 90] },
  partialPrefetching: true,
  // "Case studies" lives at /work so case pages keep their /work/[slug] URLs.
  async redirects() {
    return [{ source: "/case-studies", destination: "/work", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
