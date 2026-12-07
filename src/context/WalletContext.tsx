'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  StellarWalletsKit,
  WalletNetwork,
  WalletType,
  FreighterModule,
  xBullModule,
  LobstrModule,
} from '@creit.tech/stellar-wallets-kit';
import { STELLAR_NETWORK } from '@/lib/config';

// ── Types ─────────────────────────────────────────────────────────────────────

interface WalletContextValue {
  kit: StellarWalletsKit | null;
  address: string | null;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
}

// ── Context ───────────────────────────────────────────────────────────────────

const WalletContext = createContext<WalletContextValue>({
  kit: null,
  address: null,
  connecting: false,
  connect: async () => {},
  disconnect: () => {},
});

// ── Provider ──────────────────────────────────────────────────────────────────

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [kit, setKit] = useState<StellarWalletsKit | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  // Initialise once on client
  useEffect(() => {
    const network =
      STELLAR_NETWORK === 'TESTNET' ? WalletNetwork.TESTNET : WalletNetwork.PUBLIC;

    const instance = new StellarWalletsKit({
      network,
      selectedWalletId: WalletType.FREIGHTER,
      modules: [
        new FreighterModule(),
        new xBullModule(),
        new LobstrModule(),
      ],
    });
    setKit(instance);

    // Auto-reconnect if address was persisted
    const saved = localStorage.getItem('splitshorty_wallet_address');
    if (saved) setAddress(saved);
  }, []);

  const connect = useCallback(async () => {
    if (!kit) return;
    setConnecting(true);
    try {
      await kit.openModal({
        onWalletSelected: async (option) => {
          kit.setWallet(option.id);
          const { address: addr } = await kit.getAddress();
          setAddress(addr);
          localStorage.setItem('splitshorty_wallet_address', addr);
        },
      });
    } catch (err) {
      console.error('[wallet] connect error', err);
    } finally {
      setConnecting(false);
    }
  }, [kit]);

  const disconnect = useCallback(() => {
    setAddress(null);
    localStorage.removeItem('splitshorty_wallet_address');
  }, []);

  const value = useMemo(
    () => ({ kit, address, connecting, connect, disconnect }),
    [kit, address, connecting, connect, disconnect],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  return useContext(WalletContext);
}
