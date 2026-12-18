import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs';

import { sanitizePrerenderManifest } from './src/lib/dev/sanitize-prerender-manifest';

// Define the base Next.js configuration
const baseConfig: NextConfig = {
  devIndicators: false,
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  experimental: {
    globalNotFound: true,
    optimizePackageImports: [
      '@tabler/icons-react',
      '@radix-ui/react-icons',
      'gsap',
      'recharts',
      'date-fns',
      'framer-motion',
      '@tanstack/react-table',
      'lucide-react'
    ],
    staleTimes: {
      dynamic: 30,
      static: 180
    },
    optimisticRouting: true,
    serverActions: {
      allowedOrigins: ['portal.mecoventures.com', 'www.mecoventures.com', 'mecoventures.com']
    }
  },
  images: {
    // Serve original images directly (Supabase/local assets) instead of routing
    // them through Vercel's Image Optimization. This avoids the Hobby plan's
    // 5,000 monthly "Transformations" cap, which — once exceeded — makes newly
    // published images (whose variants aren't cached yet) fail to load.
    // Trade-off: no automatic resize/WebP, so keep uploaded images web-sized.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.slingacademy.com',
        port: ''
      },
      {
        protocol: 'https',
        hostname: new URL(
          process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://example.supabase.co'
        ).hostname,
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: ''
      }
    ]
  },
  transpilePackages: ['geist'],
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
  },
  async headers() {
    return [
      {
        source: '/images/catalog/:file',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
      }
    ];
  },
  async rewrites() {
    // Match public pages internally after proxy has redirected legacy URLs.
    return {
      beforeFiles: [
        { source: '/', destination: '/en' },
        {
          source:
            '/:section(about|accommodations|blog|contact|cookie-policy|destinations|experiences|national-parks|newsletter|our-fleet|payment-terms|privacy-policy|safari-guides|safari-packages|safaris|service-level-agreement|terms-conditions|thank-you|tours|travel-by-month)/:path*',
          destination: '/en/:section/:path*'
        }
      ],
      afterFiles: [
        { source: '/sitemap-:section.xml', destination: '/sitemaps/:section.xml' },
        { source: '/favicon.ico', destination: '/api/site-favicon' }
      ],
      fallback: []
    };
  },
  webpack: (config, { dev }) => {
    // Omit tracing and its server integrations from builds with reporting disabled.
    if (process.env.NEXT_PUBLIC_SENTRY_DISABLED === 'true') {
      config.resolve.alias['@sentry/nextjs$'] = false;
    }

    // Windows webpack persistent cache + dual compilers can concatenate
    // prerender-manifest.json, which Next then JSON.parse()s on every request.
    if (dev && process.platform === 'win32') {
      config.cache = false;
      config.plugins = config.plugins ?? [];
      config.plugins.push({
        apply(compiler: { hooks: { afterEmit: { tap: (name: string, fn: () => void) => void } } }) {
          compiler.hooks.afterEmit.tap('SanitizePrerenderManifest', () => {
            sanitizePrerenderManifest();
          });
        }
      });
    }
    return config;
  }
};

let configWithPlugins = baseConfig;

// Conditionally enable Sentry configuration
if (!process.env.NEXT_PUBLIC_SENTRY_DISABLED) {
  configWithPlugins = withSentryConfig(configWithPlugins, {
    org: process.env.NEXT_PUBLIC_SENTRY_ORG,
    project: process.env.NEXT_PUBLIC_SENTRY_PROJECT,
    // Only print logs for uploading source maps in CI
    silent: !process.env.CI,

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    widenClientFileUpload: true,

    // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
    tunnelRoute: '/monitoring',

    // Disable Sentry telemetry
    telemetry: false,

    // Sentry v10: moved under webpack namespace
    webpack: {
      reactComponentAnnotation: {
        enabled: true
      },
      treeshake: {
        removeDebugLogging: true
      }
    },

    // Disable source map upload when org/project are not configured
    sourcemaps: {
      disable: !process.env.NEXT_PUBLIC_SENTRY_ORG || !process.env.NEXT_PUBLIC_SENTRY_PROJECT
    }
  });
}

const nextConfig = configWithPlugins;
export default nextConfig;
