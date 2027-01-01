import type { NextConfig } from "next";

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import clips from './film-media/manifest.json';

// Assemble the editorial MP4s before Next inventories public files.
for (const [target, { count, sha256 }] of Object.entries(clips)) {
  const digest = (data: Buffer) => createHash('sha256').update(data).digest('hex');
  if (existsSync(target) && digest(readFileSync(target)) === sha256) continue;
  const parts = Array.from({ length: count }, (_, index) =>
    readFileSync(join(process.cwd(), 'film-media', basename(target) + '.' + index + '.part'))
  );
  const video = Buffer.concat(parts);
  if (digest(video) !== sha256) throw new Error('Invalid film data for ' + target);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, video);
}

const nextConfig: NextConfig = {
  // These clips are served directly from public. No server route reads their bytes.
  outputFileTracingExcludes: {
    '/*': ['public/camera-lab/*.mp4', 'public/blog/kabir/*.mp4', 'film-media/**', 'public/blog/100-points/*.mp4', 'public/downloads/camera-practice/*.mp4'],
  },

  /* Performance-optimized config */
  compress: true, // Enable gzip compression
  poweredByHeader: false, // Remove X-Powered-By header
  reactStrictMode: true, // Enable strict mode for better error detection
  
  // Image optimization for performance
  images: {
    formats: ['image/avif', 'image/webp'], // AVIF first (30% smaller than WebP)
    deviceSizes: [480, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    unoptimized: false,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    disableStaticImages: false,
    minimumCacheTTL: 31536000, // 1 year for aggressive caching
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'download.blender.org',
      },
      {
        protocol: 'https',
        hostname: 'cdn.worldvectorlogo.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn2.unrealengine.com',
      },
      {
        protocol: 'https',
        hostname: 'www.vectorlogo.zone',
      },
      {
        protocol: 'https',
        hostname: 'www.chaos.com',
      },
      {
        protocol: 'https',
        hostname: 'corona-renderer.com',
      },
      {
        protocol: 'https',
        hostname: 'home.otoy.com',
      },
      {
        protocol: 'https',
        hostname: 'www.adobe.com',
      },
      {
        protocol: 'https',
        hostname: 'pixologic.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
    ],
    domains: [],
    // Performance: Custom quality settings for optimized images
    qualities: [45, 50, 55, 60, 65], // 45 (hero/LCP), 50, 55 (default), 60, 65
  },
  
  // Canonicalization: force a single host (non-www apex) so search + AI crawlers
  // never see https://www.teeli.net and https://teeli.net as two separate sites.
  // This resolves the www/non-www mismatch between the sitemap (non-www) and the
  // live PageSpeed URL (www). 301 keeps link equity on the apex domain.
  async redirects() {
    return [
      {
        source: '/blog/rendered-floor-plan-definition-benefits-workflow-2025',
        destination: '/blog/rendered-floor-plan-definition-benefits-workflow-2027',
        permanent: true,
      },
      {
        source: '/blog/realistic-rooms-techniques-lighting-composition-realistic-renders-2025',
        destination: '/blog/realistic-rooms-techniques-lighting-composition-photoreal-renders-2025',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.teeli.net' }],
        destination: 'https://teeli.net/:path*',
        permanent: true,
      },
      // L2: retired routes (render-farm, placeholder and blog list pages). permanent → 308.
      { source: '/login', destination: 'https://app.teeli.net/login', permanent: true },
      { source: '/signup', destination: 'https://app.teeli.net/signup', permanent: true },
      ...['/blog/popular', '/blog/archive', '/blog/tags', '/blog/topics', '/blog/topics/:slug*', '/blog/resources', '/blog/resources/:slug*'].map(
        (source) => ({ source, destination: '/blog', permanent: true }),
      ),
      { source: '/blog/about', destination: '/company/about', permanent: true },
      ...[
        '/solutions/ai-rendering',
        '/solutions/cloud-gpu',
        '/solutions/sustainability',
        '/technology/rendering-engine',
        '/insights/press',
        '/insights/reports',
        '/projects/case-studies',
        '/projects/showreel',
        '/projects/viewer',
        '/logo-concepts',
      ].map((source) => ({ source, destination: '/', permanent: true })),
    ];
  },

  // Aggressive caching headers for static assets
  async headers() {
    return [
      {
        source: '/downloads/ai-blender/:file',
        headers: [
          { key: 'Content-Disposition', value: 'attachment' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
      ...['Orvene-v01.blend', 'ORVENE-Label-Check.blend'].map((file) => ({
        source: `/downloads/orvene/${file}`,
        headers: [
          { key: 'Content-Type', value: 'application/octet-stream' },
          { key: 'Content-Disposition', value: `attachment; filename="${file}"` },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      })),
      {
        source: '/blog/:file*.(webp|avif|jpg|jpeg|png|svg|gif)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/blog-images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/illustrations/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  
  // Performance: Optimize package imports and code splitting
  experimental: {
    optimizePackageImports: [
      'react',
      'react-dom',
      '@vercel/analytics'
    ],
    optimizeCss: true, // Optimize CSS during production build
    webpackBuildWorker: true, // Enable parallel webpack builds
  },
  
  // Production optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  
  // 🎯 FIX #4: Modern browser target (removes polyfills)
  // Browserslist in package.json targets modern browsers (ES2020+)
  // Excludes: IE11, Safari < 14, Chrome < 87
  // Impact: -10-15KB bundle size, +2-5 performance points
  
  // Turbopack configuration (Next.js 16 default)
  turbopack: {
    root: process.cwd(), // Fix for Next.js 16 inferred workspace root error
  },
  
  basePath: '',
  assetPrefix: '',
};

export default nextConfig;
