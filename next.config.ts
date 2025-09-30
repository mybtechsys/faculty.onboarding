import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  // Production optimizations
  // Removed standalone mode to fix CSS loading issues
  // output: process.env.NODE_ENV === 'production' ? 'standalone' : undefined,

  // Reduce build size
  productionBrowserSourceMaps: false,

  // Image optimization
  images: {
    minimumCacheTTL: 60,
    formats: ['image/webp'],
  },

  // Build optimizations
  swcMinify: true,
  compress: true,

  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },

  // Fast Refresh configuration
  reactStrictMode: true,
  
  // Webpack configuration for better hot reload
  webpack: (config, { dev, isServer }) => {
    // Optimize for development
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: /node_modules/,
      };
      
      // Enable source maps for better debugging
      config.devtool = 'eval-source-map';
    }
    
    return config;
  },
  
  // Experimental features for better DX
  experimental: {
    // Turbopack for faster builds (optional, remove if causing issues)
    // turbo: {
    //   resolveAlias: {
    //     '@': './src',
    //   },
    // },
  },
  
  // Headers for CORS in development
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: 'http://localhost:5050' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version' },
        ],
      },
    ];
  },
};

export default nextConfig;
