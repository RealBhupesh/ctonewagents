import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Add remotePatterns here if you plan to load external images
  },
  experimental: {
    typedRoutes: true
  }
};

export default nextConfig;
