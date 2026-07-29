import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@hospital/api-client', '@hospital/shared'],
};

export default nextConfig;
