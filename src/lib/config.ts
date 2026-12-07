export const STELLAR_NETWORK =
  (process.env['NEXT_PUBLIC_STELLAR_NETWORK'] as 'TESTNET' | 'MAINNET') ?? 'TESTNET';

export const SOROBAN_RPC_URL =
  process.env['NEXT_PUBLIC_SOROBAN_RPC_URL'] ??
  'https://soroban-testnet.stellar.org';

export const NETWORK_PASSPHRASE =
  process.env['NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE'] ??
  'Test SDF Network ; September 2015';

export const CONTRACT_ID =
  process.env['NEXT_PUBLIC_CONTRACT_ID'] ?? '';

export const API_BASE_URL =
  process.env['NEXT_PUBLIC_API_BASE_URL'] ?? 'http://localhost:3001';

export const EXPLORER_BASE =
  STELLAR_NETWORK === 'TESTNET'
    ? 'https://testnet.steexp.com'
    : 'https://steexp.com';
