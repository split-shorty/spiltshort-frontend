'use client';

import { useState, useCallback } from 'react';
import { useWallet } from '@/context/WalletContext';
import AllocationBar from '@/components/AllocationBar';
import { createSplit } from '@/lib/contract';
import { EXPLORER_BASE } from '@/lib/config';

interface Row {
  id: number;
  address: string;
  bps: string; // string while editing, e.g. "5000"
}

let rowIdSeq = 0;

function newRow(): Row {
  return { id: ++rowIdSeq, address: '', bps: '' };
}

export default function NewSplitPage() {
  const { address: walletAddress, connect, kit } = useWallet();
  const [rows, setRows] = useState<Row[]>([newRow(), newRow()]);
  const [submitting, setSubmitting] = useState(false);
  const [txResult, setTxResult] = useState<{ splitId: bigint; txHash?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ── Allocation maths ────────────────────────────────────────────────────────
  const totalBps = rows.reduce((sum, r) => sum + (parseInt(r.bps) || 0), 0);
  const isValid =
    totalBps === 10_000 &&
    rows.every((r) => r.address.trim().length >= 56 && (parseInt(r.bps) || 0) > 0) &&
    new Set(rows.map((r) => r.address.trim())).size === rows.length;

  // ── Row helpers ─────────────────────────────────────────────────────────────
  const updateRow = useCallback((id: number, field: keyof Row, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }, []);

  const addRow = () => setRows((prev) => [...prev, newRow()]);

  const removeRow = (id: number) =>
    setRows((prev) => (prev.length > 2 ? prev.filter((r) => r.id !== id) : prev));

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !kit || !isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      const recipients = rows.map((r) => ({
        address: r.address.trim(),
        bps: parseInt(r.bps),
      }));

      const signTransaction = async (xdrStr: string) => {
        const { signedTxXdr } = await kit.signTransaction(xdrStr, {
          address: walletAddress,
          networkPassphrase: 'Test SDF Network ; September 2015',
        });
        return signedTxXdr;
      };

      const splitId = await createSplit(walletAddress, recipients, signTransaction);
      setTxResult({ splitId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success state ───────────────────────────────────────────────────────────
  if (txResult) {
    return (
      <div className="max-w-lg mx-auto card text-center space-y-4">
        <div className="text-4xl">🎉</div>
        <h2 className="text-xl font-bold text-green-400">Split Created!</h2>
        <p className="text-slate-400 text-sm">
          Split <span className="font-mono text-slate-200">#{txResult.splitId.toString()}</span> is live on Stellar Testnet.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button onClick={() => { setTxResult(null); setRows([newRow(), newRow()]); }} className="btn-secondary">
            Create Another
          </button>
          <a href={`/dashboard`} className="btn-primary">
            View Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Split Pool</h1>
        <p className="text-slate-400 text-sm mt-1">
          Define recipients and their basis-point allocations (must sum to 100.00%).
        </p>
      </div>

      {!walletAddress && (
        <div className="card flex items-center justify-between gap-4">
          <p className="text-sm text-slate-400">Connect your wallet to create a split.</p>
          <button onClick={connect} className="btn-primary text-sm">Connect Wallet</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Allocation bar */}
        <div className="card">
          <AllocationBar total={totalBps} />
        </div>

        {/* Recipient rows */}
        <div className="card space-y-3">
          <div className="grid grid-cols-[1fr_120px_36px] gap-2 text-xs uppercase tracking-wide text-slate-500 pb-1 border-b border-slate-800">
            <span>Recipient Address</span>
            <span>Basis Points</span>
            <span />
          </div>

          {rows.map((row, idx) => (
            <div key={row.id} className="grid grid-cols-[1fr_120px_36px] gap-2 items-center">
              <input
                className="input font-mono text-xs"
                placeholder="G... or C..."
                value={row.address}
                onChange={(e) => updateRow(row.id, 'address', e.target.value)}
                disabled={submitting}
              />
              <div className="relative">
                <input
                  className="input text-right pr-7"
                  placeholder="5000"
                  type="number"
                  min="1"
                  max="10000"
                  value={row.bps}
                  onChange={(e) => updateRow(row.id, 'bps', e.target.value)}
                  disabled={submitting}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500">bps</span>
              </div>
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                disabled={rows.length <= 2 || submitting}
                className="text-slate-500 hover:text-red-400 disabled:opacity-30 transition-colors text-lg leading-none"
                title="Remove"
              >
                ×
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addRow}
            disabled={submitting || rows.length >= 50}
            className="text-sm text-brand-500 hover:text-brand-400 disabled:opacity-30"
          >
            + Add recipient
          </button>
        </div>

        {/* Validation hints */}
        {rows.some((r) => r.address.trim().length > 0 && r.address.trim().length < 56) && (
          <p className="text-xs text-yellow-400">⚠ One or more addresses look too short (Stellar addresses are 56 chars).</p>
        )}
        {new Set(rows.map((r) => r.address.trim())).size < rows.length && (
          <p className="text-xs text-red-400">⚠ Duplicate addresses detected.</p>
        )}

        {error && (
          <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!walletAddress || !isValid || submitting}
          className="btn-primary w-full py-3"
        >
          {submitting ? 'Creating Split…' : 'Create Split on-chain'}
        </button>
      </form>
    </div>
  );
}
