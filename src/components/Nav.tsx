'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from '@/context/WalletContext';

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== '/' && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={`text-sm transition-colors ${
        active ? 'text-brand-400 font-medium' : 'text-slate-400 hover:text-slate-100'
      }`}
    >
      {children}
    </Link>
  );
}

export default function Nav() {
  const { address, connecting, connect, disconnect } = useWallet();

  const short = address
    ? `${address.slice(0, 4)}…${address.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-500 text-lg shrink-0">
          <span className="text-2xl">⚡</span>
          <span className="hidden sm:inline">Split Shorty</span>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-5">
          <NavLink href="/splits/new">New Split</NavLink>
          <NavLink href="/splits/claim">Claim Split</NavLink>
          <NavLink href="/streams/new">New Stream</NavLink>
          <NavLink href="/streams/claim">Claim Stream</NavLink>
          <NavLink href="/dashboard">Dashboard</NavLink>
        </nav>

        {/* Wallet */}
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
