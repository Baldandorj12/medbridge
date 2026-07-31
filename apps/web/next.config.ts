import type { NextConfig } from 'next';

const isGithubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: isGithubPages ? '/medbridge' : undefined,
  assetPrefix: isGithubPages ? '/medbridge/' : undefined,
  images: {
    unoptimized: true,
  },
  transpilePackages: ['@hospital/api-client', '@hospital/shared', '@hospital/domain', '@hospital/ui-tokens'],
};

export default nextConfig;
