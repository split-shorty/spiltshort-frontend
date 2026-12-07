'use client';

import { useCallback, useEffect, useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import StreamCounter from '@/components/StreamCounter';
import { fetchStreams, type Stream } from '@/lib/api';
import { claimStream, cancelStream } from '@/lib/contract';
import { EXPLORER_BASE } from '@/lib/config';

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function StatusPill({ isEnded }: { isEnded: boolean }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${isEnded ? 'bg-slate-800 text-slate-500' : 'bg-green-950 text-green-400'}`}>
      {isEnded ? 'Ended' : 'Active'}
    </span>
  );
}

// ── Stream Card ───────────────────────────────────────────────────────────────

function StreamCard({
  stream,
  walletAddress,
  kit,
  onRefresh,
}: {
  stream: Stream;
  walletAddress: string;
  kit: NonNullable<ReturnType<typeof useWallet>['kit']>;
  onRefresh: () => void;
}) {
  const [claiming,   setClaiming]   = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [txHash,     setTxHash]     = useState<string | null>(null);
  const [error,      setError]      = useState<string | null>(null);

  const isRecipient = stream.recipientAddress === walletAddress;
  const isSender    = stream.senderAddress    === walletAddress;

  const signFn = useCallback(
    async (xdrStr: string) => {
      const { signedTxXdr } = await kit.signTransaction(xdrStr, {
        address: walletAddress,
        networkPassphrase: 'Test SDF Network ; September 2015',
      });
      return signedTxXdr;
    },
    [kit, walletAddress],
  );

  const handleClaim = async () => {
    setClaiming(true);
    setError(null);
    setTxHash(null);
    try {
      await claimStream(walletAddress, BigInt(stream.id), signFn);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Claim failed');
    } finally {
      setClaiming(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this stream? Vested tokens go to the recipient; unvested are refunded to you.')) return;
    setCancelling(true);
    setError(null);
    try {
      await cancelStream(walletAddress, BigInt(stream.id), signFn);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancel failed');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="card space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-400">Stream #{stream.id}</span>
            <StatusPill isEnded={stream.isEnded} />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isRecipient ? `From ${shortAddr(stream.senderAddress)}` : `To ${shortAddr(stream.recipientAddress)}`}
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400">{shortAddr(stream.tokenAddress)}</span>
      </div>

      {/* Live counter */}
      {!stream.isEnded && (
        <StreamCounter
          totalAmount={BigInt(stream.totalAmount)}
          startTime={BigInt(stream.startTime)}
          cliffTime={BigInt(stream.cliffTime)}
          endTime={BigInt(stream.endTime)}
          claimedAmount={0n}
          isEnded={stream.isEnded}
        />
      )}

      {stream.isEnded && (
        <p className="text-sm text-slate-500 text-center py-2">This stream has ended.</p>
      )}

      {/* Actions */}
      {!stream.isEnded && (
        <div className="flex gap-2">
          {isRecipient && (
            <button
              onClick={handleClaim}
              disabled={claiming}
              className="btn-primary flex-1"
            >
              {claiming ? 'Claiming…' : 'Claim'}
            </button>
          )}
          {isSender && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="btn-secondary flex-1 text-red-400 border-red-900 hover:bg-red-950"
            >
              {cancelling ? 'Cancelling…' : 'Cancel Stream'}
            </button>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}
      {txHash && (
        <a
          href={`${EXPLORER_BASE}/tx/${txHash}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-brand-500 hover:underline"
        >
          View tx ↗
        </a>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ClaimStreamPage() {
  const { address, connect, kit } = useWallet();
  const [streams, setStreams]     = useState<{ outgoing: Stream[]; incoming: Stream[] } | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error,   setError]       = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStreams(address);
      setStreams(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load streams');
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => { load(); }, [load]);

  if (!address) {
    return (
      <div className="card max-w-md mx-auto text-center space-y-4 mt-16">
        <p className="text-slate-400">Connect your wallet to view and claim your streams.</p>
        <button onClick={connect} className="btn-primary">Connect Wallet</button>
      </div>
    );
  }

  const all = [
    ...(streams?.incoming ?? []),
    ...(streams?.outgoing ?? []),
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Stream Claim Portal</h1>
        <button onClick={load} disabled={loading} className="btn-secondary text-sm">
          {loading ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {loading && !streams && (
        <div className="text-center py-16 text-slate-500">Loading streams…</div>
      )}

      {!loading && all.length === 0 && (
        <div className="card text-center py-10 text-slate-600 text-sm space-y-3">
          <p>No streams found for your address.</p>
          <a href="/streams/new" className="btn-primary inline-block">Create a Stream</a>
        </div>
      )}

      {all.length > 0 && kit && (
        <div className="space-y-4">
          {all.map((s) => (
            <StreamCard
              key={s.id}
              stream={s}
              walletAddress={address}
              kit={kit}
              onRefresh={load}
            />
          ))}
        </div>
      )}
    </div>
  );
}
