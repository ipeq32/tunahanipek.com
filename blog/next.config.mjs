import process from 'node:process';

import createNextIntlPlugin from 'next-intl/plugin';
import { DeleteSourceMapsPlugin } from 'webpack-delete-sourcemaps-plugin';
import { SERVERLESS_BROWSER_TRACE_INCLUDES } from './serverless-browser-includes.mjs';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** React geliştirme modunda hata yığınlarını `eval` ile kurar; canlıda gerekmez. */
const devOnlyEval = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '';

/**
 * Enforce edilen CSP. `unsafe-inline`, Next.js'in satır içi başlangıç betikleri
 * için gereklidir; nonce kullanmak her sayfayı dinamik yapıp önbelleği kapatırdı.
 * UploadThing yükleme uçları ve Vercel Analytics alan adları
 * connect/script-src'e dahil edilmiştir.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  `script-src 'self' 'unsafe-inline'${devOnlyEval} https://va.vercel-scripts.com https://accounts.google.com`,
  "frame-src 'self' https://accounts.google.com",
  "connect-src 'self' https://*.ingest.uploadthing.com https://*.uploadthing.com https://*.ufs.sh https://utfs.io https://va.vercel-scripts.com https://*.vercel-insights.com https://accounts.google.com https://oauth2.googleapis.com https://github.com https://www.linkedin.com https://api.linkedin.com",
  'upgrade-insecure-requests',
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['playwright-core', '@sparticuz/chromium'],
  outputFileTracingIncludes: {
    '/api/ai/project-screenshots': SERVERLESS_BROWSER_TRACE_INCLUDES,
    '/api/ai/content': SERVERLESS_BROWSER_TRACE_INCLUDES,
  },
  images: {
    /** Her genişlik ayrı bir dönüştürme sayılır; kota için az ve uzun ömürlü tutulur. */
    qualities: [75],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: [
      { protocol: 'https', hostname: 'utfs.io', pathname: '/**' },
      { protocol: 'https', hostname: '**.ufs.sh', pathname: '/**' },
      { protocol: 'https', hostname: 'uploadthing.com', pathname: '/**' },
      { protocol: 'https', hostname: 'img.icons8.com', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: 'media.licdn.com', pathname: '/**' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value:
              'camera=(), microphone=(), geolocation=(), identity-credentials-get=(self)',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
        ],
      },
      {
        source: '/api/admin/resume/preview',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self'",
          },
        ],
      },
    ];
  },
  webpack(config, { isServer }) {
    config.watchOptions = {
      poll: 1000,
      aggregateTimeout: 300,
    };
    config.plugins.push(
      new DeleteSourceMapsPlugin({ isServer, keepServerSourcemaps: true })
    );
    return config;
  },
};

export default withNextIntl(nextConfig);
