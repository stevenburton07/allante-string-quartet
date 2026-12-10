import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Lint is a separate gate (`npm run lint`); since Next 16, `next build`
  // no longer lints at all.

  async redirects() {
    return [
      // The song list moved under Hire us (2026-12); keep old links working.
      { source: '/repertoire', destination: '/hire/repertoire', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // camera=(self) — the admin QR check-in scanner calls getUserMedia.
          // camera=() blocks it for our own origin too, and the failure surfaces
          // as a misleading "check camera permissions" message.
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
