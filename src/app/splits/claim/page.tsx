'use client';

import { useCallback, useEffect, useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { fetchSplits, type Split } from '@/lib/api';
import { claimFromSplit } from '@/lib/contract';

// ── USDC testnet SAC — users can override with any token address
const DEFAULT_TOKEN = process.env['NEXT_PUBLIC_USDC_TOKEN'] ?? '';

function bpsToPercent(bps: number) {
  return (bps / 100).toFixed(2) + '%';
}

function SplitCard({
  split,
  walletAddress,
  kit,
  onRefresh,
}: {
  split: Split;
  walletAddress: string;
  kit: NonNullable<ReturnType<typeof useWallet>['kit']>;
  onRefresh: () => void;
}) {
  const [tokenAddr, setTokenAddr] = useState(DEFAULT_TOKEN);
  const [claiming,  setClaiming]  = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [claimed,   setClaimed]   = useState<bigint | null>(null);

  const myShare = split.recipients.find((r) => r.address === walletAddress);

  const handleClaim = async () => {
    if (!tokenAddr.trim()) { setError('Enter a token address.'); return; }
    setClaiming(true);
    setError(null);
    setClaimed(null);
    try {
      const signFn = async (xdrStr: string) => {
        const { signedTxXdr } = await kit.signTransaction(xdrStr, {
          address: walletAddress,
          networkPassphrase: 'Test SDF Network ; September 2015',
        });
        return signedTxXdr;
      };
      const amount = await claimFromSplit(walletAddress, BigInt(split.id), tokenAddr.trim(), signFn);
      setClaimed(amount);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Claim failed');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="card space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <span className="font-mono text-xs text-slate-400">Split #{split.id}</span>
          {split.adminAddress === walletAddress && (
            <span className="ml-2 text-xs bg-brand-900 text-brand-300 rounded px-1.5 py-0.5">Admin</span>
          )}
        </div>
        <span className="text-xs text-slate-500">{split.recipients.length} recipients</span>
      </div>

      {/* Recipients */}
      <div className="space-y-1">
        {split.recipients.map((r) => (
          <div
            key={r.id}
            className={`flex items-center justify-between rounded px-3 py-1.5 text-xs ${
              r.address === walletAddress ? 'bg-brand-900/40 border border-brand-700' : 'bg-slate-800/50'
            }`}
          >
            <span className="font-mono text-slate-300">
              {r.address.slice(0, 8)}…{r.address.slice(-6)}
              {r.address === walletAddress && (
                <span className="ml-1 text-brand-400">(you)</span>
              )}
            </span>
            <span className="text-slate-400 font-medium">{bpsToPercent(r.bps)}</span>
          </div>
        ))}
      </div>

      {/* Claim section — only for recipients */}
      {myShare && (
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <label className="label">Token to Claim</label>
          <input
            className="input font-mono text-xs"
            placeholder="C... token SAC address"
            value={tokenAddr}
            onChange={(e) => setTokenAddr(e.target.value)}
            disabled={claiming}
          />
          <button onClick={handleClaim} disabled={claiming} className="btn-primary w-full">
            {claiming ? 'Claiming…' : `Claim My ${bpsToPercent(myShare.bps)} Share`}
          </button>
          {claimed !== null && (
            <p className="text-xs text-green-400 text-center">
              ✓ Claimed {claimed.toString()} stroops
            </p>
          )}
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ClaimSplitPage() {
  const { address, connect, kit } = useWallet();
  const [splits,  setSplits]  = useState<Split[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSplits(address);
      setSplits(data.splits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load splits');
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => { load(); }, [load]);

  if (!address) {
    return (
      <div className="card max-w-md mx-auto text-center space-y-4 mt-16">
        <p className="text-slate-400">Connect your wallet to claim your split shares.</p>
        <button onClick={connect} className="btn-primary">Connect Wallet</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Claim Split Shares</h1>
        <button onClick={load} disabled={loading} className="btn-secondary text-sm">
          {loading ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {loading && splits.length === 0 && (
        <div className="text-center py-16 text-slate-500">Loading splits…</div>
      )}

      {!loading && splits.length === 0 && (
        <div className="card text-center py-10 text-slate-600 text-sm space-y-3">
          <p>No splits found for your address.</p>
          <a href="/splits/new" className="btn-primary inline-block">Create a Split</a>
        </div>
      )}

      {splits.length > 0 && kit && (
        <div className="space-y-4">
          {splits.map((s) => (
            <SplitCard key={s.id} split={s} walletAddress={address} kit={kit} onRefresh={load} />
          ))}
        </div>
      )}
    </div>
  );
}
