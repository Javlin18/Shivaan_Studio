import type { NextConfig } from "next";

const nextConfig = {
  async redirects() {
    return [
      {
        source: '/pages/about',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/about-us',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/pages/about-us',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/pages/locator',
        destination: '/locator',
        permanent: true,
      },
      {
        source: '/store-locator',
        destination: '/locator',
        permanent: true,
      },
      {
        source: '/pages/store-locator',
        destination: '/locator',
        permanent: true,
      },
      {
        source: '/pages/contact',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/contact-us',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/pages/contact-us',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/pages/careers',
        destination: '/careers',
        permanent: true,
      },
      {
        source: '/jobs',
        destination: '/careers',
        permanent: true,
      },
      {
        source: '/pages/jobs',
        destination: '/careers',
        permanent: true,
      },
      {
        source: '/privacy',
        destination: '/pages/privacy',
        permanent: true,
      },
      {
        source: '/privacy-policy',
        destination: '/pages/privacy',
        permanent: true,
      },
      {
        source: '/privacy-policy-2',
        destination: '/pages/privacy',
        permanent: true,
      },
      {
        source: '/return-cancellation-policy',
        destination: '/pages/returns',
        permanent: true,
      },
      {
        source: '/shipping-policy',
        destination: '/pages/shipping',
        permanent: true,
      },
      {
        source: '/shipping',
        destination: '/pages/shipping',
        permanent: true,
      },
      {
        source: '/returns',
        destination: '/pages/returns',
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
