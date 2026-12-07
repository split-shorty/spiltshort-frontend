import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allow @stellar/stellar-sdk (which ships ESM) to be transpiled
  transpilePackages: ['@stellar/stellar-sdk', '@creit.tech/stellar-wallets-kit'],
};

export default nextConfig;
