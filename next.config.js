/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ['zzuhann-dev.stellar-zone.com'],
  images: {
    formats: ['image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-b7b01bb9cbef44f2bdd3b7b3a5c1b4b7.r2.dev',
      },
      {
        protocol: 'https',
        hostname: 'pub-1ea260dddf7f40e4b473626d08cc1689.r2.dev',
      },
      {
        protocol: 'https',
        hostname: 'cdn.stellar-zone.com',
      },
    ],
    minimumCacheTTL: 2678400, // 31 days
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/__/auth/:path*',
        destination: 'https://stellar-7b82b.firebaseapp.com/__/auth/:path*',
      },
    ];
  },
};

module.exports = nextConfig;

const { withSentryConfig } = require('@sentry/nextjs');

module.exports = withSentryConfig(module.exports, {
  org: 'stellar-4b',
  project: 'stellar-web',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // Don't fail the build if Sentry sourcemap upload fails
  errorHandler: (err) => console.warn('[Sentry] sourcemap upload failed:', err),

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  webpack: {
    automaticVercelMonitors: true,

    treeshake: {
      removeDebugLogging: true,
    },
  },
});
