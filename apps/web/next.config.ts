import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Agent instructions live in the root CLAUDE.md; stop `next dev` from writing apps/web/AGENTS.md
  agentRules: false,
  cacheComponents: true,
  experimental: {
    agentUpgrade: false,
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        as: '*.css',
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
};

export default nextConfig;
