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
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/splits/new"   className="btn-primary  px-6 py-3 text-base">Create a Split</Link>
        <Link href="/streams/new"  className="btn-secondary px-6 py-3 text-base">Create a Stream</Link>
        <Link href="/splits/claim" className="btn-secondary px-6 py-3 text-base">Claim Splits</Link>
        <Link href="/streams/claim" className="btn-secondary px-6 py-3 text-base">Claim Streams</Link>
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
            tokens per second in real time. Cancel anytime to refund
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

      {/* Workflow */}
      <div className="w-full max-w-3xl text-left">
        <h2 className="text-lg font-semibold text-slate-300 mb-4">How it works</h2>
        <ol className="space-y-3 text-sm text-slate-400">
          <li className="flex gap-3">
            <span className="text-brand-500 font-bold w-6 shrink-0">1.</span>
            <span>Connect your Freighter wallet on Stellar Testnet.</span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-500 font-bold w-6 shrink-0">2.</span>
            <span>
              Create a <strong className="text-slate-200">Split Pool</strong> — assign recipients and their
              percentage allocations. Anyone can deposit into it.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-500 font-bold w-6 shrink-0">3.</span>
            <span>
              Or launch a <strong className="text-slate-200">Token Stream</strong> — lock an amount with a
              cliff and end date. The recipient claims vested tokens in real time.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-500 font-bold w-6 shrink-0">4.</span>
            <span>
              Visit the <strong className="text-slate-200">Dashboard</strong> to view indexed activity and
              download a CSV accounting statement.
            </span>
          </li>
        </ol>
      </div>
    </div>
  );
}
