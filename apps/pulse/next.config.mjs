import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDevelopment = process.env.NODE_ENV === 'development';
const distDir = process.env.NEXT_E2E_ISOLATED_OUTPUT === '1' ? '.next-e2e' : '.next';
const supabaseConnectSources = getSupabaseConnectSources();

function getSupabaseConnectSources() {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  if (!configuredUrl) return [];

  try {
    const url = new URL(configuredUrl);
    const websocketProtocol = url.protocol === 'https:' ? 'wss:' : url.protocol === 'http:' ? 'ws:' : null;
    return [url.origin, websocketProtocol ? `${websocketProtocol}//${url.host}` : null].filter(Boolean);
  } catch {
    return [];
  }
}

export const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(self), geolocation=(self), payment=(self), usb=()',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self' https://checkout.stripe.com",
      `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''} https://js.stripe.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      `connect-src 'self' https: wss: ${supabaseConnectSources.join(' ')}`,
      "worker-src 'self' blob:",
      "child-src 'self' blob:",
      "frame-src 'self' https://ntrdd.mlsmatrix.com https://js.stripe.com https://hooks.stripe.com",
      ...(isDevelopment ? [] : ['upgrade-insecure-requests']),
    ].join('; '),
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir,
  outputFileTracingRoot: path.join(__dirname, '../..'),
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      {
        source: '/compliance/tahsin-reza-real-broker-iabs.pdf',
        headers: securityHeaders.map((header) => {
          if (header.key === 'X-Frame-Options') return { ...header, value: 'SAMEORIGIN' };
          if (header.key === 'Content-Security-Policy') return { ...header, value: header.value.replace("frame-ancestors 'none'", "frame-ancestors 'self'") };
          return header;
        }),
      },
      { source: '/books/:token', headers: [
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ] },
      { source: '/property-profile/:token', headers: [
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ] },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        pathname: '/**',
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      'react-sortable-hoc': path.join(__dirname, 'lib', 'compat', 'reactSortableHoc.tsx'),
    };

    return config;
  },
  transpilePackages: ['three', '@strudel/web', '@strudel/core'],
};

export default nextConfig;

