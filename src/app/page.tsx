import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center text-center gap-10 py-16">
      {/* Hero */}
      <div className="flex flex-col items-center gap-4">
        <span className="text-6xl">⚡</span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Split Shorty
        </h1>
        <p className="max-w-xl text-slate-400 text-lg">
          Continuous revenue splitting and time-vested token streaming on{' '}
          <span className="text-brand-500 font-semibold">Stellar Soroban</span>.
          Built for open-source teams, DAOs, and creators.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/splits/new" className="btn-primary px-6 py-3 text-base">
          Create a Split
        </Link>
        <Link href="/streams/new" className="btn-secondary px-6 py-3 text-base">
          Create a Stream
        </Link>
      </div>

      {/* Feature cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 w-full max-w-4xl text-left mt-4">
        <div className="card">
          <h2 className="font-semibold text-brand-400 mb-2">⚡ Instant Splits</h2>
          <p className="text-sm text-slate-400">
            Define basis-point allocations for up to 50 recipients. Anyone can
            deposit — recipients pull their share whenever they want.
          </p>
        </div>
        <div className="card">
          <h2 className="font-semibold text-brand-400 mb-2">🌊 Token Streams</h2>
          <p className="text-sm text-slate-400">
            Lock tokens with cliff + linear vesting. The recipient earns
            token-per-second in real time. Cancel at any point to refund
            the unvested portion.
          </p>
        </div>
        <div className="card">
          <h2 className="font-semibold text-brand-400 mb-2">📊 Payout Reports</h2>
          <p className="text-sm text-slate-400">
            Full indexed history of every deposit and claim, with one-click
            CSV export for accounting.
          </p>
        </div>
      </div>
    </div>
  );
}
