import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@hospital/api-client', '@hospital/shared', '@hospital/domain', '@hospital/ui-tokens'],
};

export default nextConfig;
