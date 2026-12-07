'use client';

import Link from 'next/link';
import { useWallet } from '@/context/WalletContext';

export default function Nav() {
  const { address, connecting, connect, disconnect } = useWallet();

  const short = address
    ? `${address.slice(0, 4)}…${address.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-500 text-lg">
          <span className="text-2xl">⚡</span> Split Shorty
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-400">
          <Link href="/splits/new"   className="hover:text-slate-100 transition-colors">Create Split</Link>
          <Link href="/streams/new"  className="hover:text-slate-100 transition-colors">Create Stream</Link>
          <Link href="/dashboard"    className="hover:text-slate-100 transition-colors">Dashboard</Link>
        </nav>

        {/* Wallet button */}
        <div className="flex items-center gap-3">
          {address ? (
            <>
              <span className="hidden sm:block text-xs font-mono text-slate-400 bg-slate-800 px-2 py-1 rounded">
                {short}
              </span>
              <button onClick={disconnect} className="btn-secondary text-xs px-3 py-1.5">
                Disconnect
              </button>
            </>
          ) : (
            <button onClick={connect} disabled={connecting} className="btn-primary text-xs px-3 py-1.5">
              {connecting ? 'Connecting…' : 'Connect Wallet'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
