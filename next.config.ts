import type { NextConfig } from "next";

const nextConfig = {
  async redirects() {
    return [
      {
        source: '/about',
        destination: '/pages/about',
        permanent: true,
      },
      {
        source: '/about-us',
        destination: '/pages/about',
        permanent: true,
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 604800, // Cache on CDN for 7 days
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
