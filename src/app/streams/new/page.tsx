'use client';

import { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { createStream } from '@/lib/contract';
import { EXPLORER_BASE } from '@/lib/config';

// ── Helpers ───────────────────────────────────────────────────────────────────

function nowPlusDays(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"
}

function toUnixSeconds(localDt: string): bigint {
  return BigInt(Math.floor(new Date(localDt).getTime() / 1000));
}

/** Format a stroop-level bigint as a human amount with 7 decimal places (XLM / USDC). */
function formatAmount(stroops: bigint): string {
  const whole = stroops / 10_000_000n;
  const frac  = stroops % 10_000_000n;
  return `${whole}.${frac.toString().padStart(7, '0')}`;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function NewStreamPage() {
  const { address: walletAddress, connect, kit } = useWallet();

  const [form, setForm] = useState({
    recipient: '',
    token:     '',
    amount:    '',       // in whole token units
    startAt:   nowPlusDays(0),
    cliffAt:   nowPlusDays(0),
    endAt:     nowPlusDays(30),
  });

  const [submitting, setSubmitting] = useState(false);
  const [txResult, setTxResult]     = useState<{ streamId: bigint } | null>(null);
  const [error, setError]           = useState<string | null>(null);

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }));

  // ── Derived validation ────────────────────────────────────────────────────

  const startTs = form.startAt ? toUnixSeconds(form.startAt) : 0n;
  const cliffTs = form.cliffAt ? toUnixSeconds(form.cliffAt) : 0n;
  const endTs   = form.endAt   ? toUnixSeconds(form.endAt)   : 0n;

  const durationSecs = endTs > startTs ? endTs - startTs : 0n;
  const durationDays = Number(durationSecs) / 86_400;

  const amountNum = parseFloat(form.amount) || 0;
  const amountStroops = BigInt(Math.floor(amountNum * 10_000_000));

  const errors: string[] = [];
  if (form.recipient && form.recipient.length < 56) errors.push('Recipient address looks too short.');
  if (form.token && form.token.length < 56)         errors.push('Token address looks too short.');
  if (amountNum <= 0)                               errors.push('Amount must be greater than 0.');
  if (cliffTs < startTs)                            errors.push('Cliff must be on or after start.');
  if (endTs <= startTs)                             errors.push('End must be after start.');

  const isValid =
    errors.length === 0 &&
    form.recipient.length >= 56 &&
    form.token.length >= 56 &&
    amountNum > 0 &&
    form.startAt && form.cliffAt && form.endAt;

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !kit || !isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      const signTransaction = async (xdrStr: string) => {
        const { signedTxXdr } = await kit.signTransaction(xdrStr, {
          address: walletAddress,
          networkPassphrase: 'Test SDF Network ; September 2015',
        });
        return signedTxXdr;
      };

      const streamId = await createStream(
        walletAddress,
        form.recipient.trim(),
        form.token.trim(),
        amountStroops,
        startTs,
        cliffTs,
        endTs,
        signTransaction,
      );
      setTxResult({ streamId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success state ─────────────────────────────────────────────────────────

  if (txResult) {
    return (
      <div className="max-w-lg mx-auto card text-center space-y-4">
        <div className="text-4xl">🌊</div>
        <h2 className="text-xl font-bold text-green-400">Stream Created!</h2>
        <p className="text-slate-400 text-sm">
          Stream{' '}
          <span className="font-mono text-slate-200">#{txResult.streamId.toString()}</span> is
          live. The recipient can now claim vested tokens in real time.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => { setTxResult(null); setForm({ recipient: '', token: '', amount: '', startAt: nowPlusDays(0), cliffAt: nowPlusDays(0), endAt: nowPlusDays(30) }); }}
            className="btn-secondary"
          >
            Create Another
          </button>
          <a href="/streams/claim" className="btn-primary">
            Go to Claim Portal
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Token Stream</h1>
        <p className="text-slate-400 text-sm mt-1">
          Lock tokens with cliff + linear vesting. The recipient earns tokens
          per second after the cliff.
        </p>
      </div>

      {!walletAddress && (
        <div className="card flex items-center justify-between gap-4">
          <p className="text-sm text-slate-400">Connect your wallet to create a stream.</p>
          <button onClick={connect} className="btn-primary text-sm">Connect Wallet</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Recipient + Token */}
        <div className="card space-y-4">
          <div>
            <label className="label">Recipient Address</label>
            <input className="input font-mono text-xs" placeholder="G... stellar address" value={form.recipient} onChange={set('recipient')} disabled={submitting} />
          </div>
          <div>
            <label className="label">Token Contract Address</label>
            <input className="input font-mono text-xs" placeholder="C... SAC address (e.g. USDC testnet)" value={form.token} onChange={set('token')} disabled={submitting} />
          </div>
          <div>
            <label className="label">Total Amount</label>
            <div className="relative">
              <input className="input pr-16" type="number" min="0.0000001" step="0.0000001" placeholder="100.0000000" value={form.amount} onChange={set('amount')} disabled={submitting} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">tokens</span>
            </div>
            {amountNum > 0 && (
              <p className="text-xs text-slate-500 mt-1">{formatAmount(amountStroops)} stroops</p>
            )}
          </div>
        </div>

        {/* Schedule */}
        <div className="card space-y-4">
          <h2 className="text-sm font-semibold text-slate-300">Vesting Schedule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Start</label>
              <input className="input text-xs" type="datetime-local" value={form.startAt} onChange={set('startAt')} disabled={submitting} />
            </div>
            <div>
              <label className="label">Cliff</label>
              <input className="input text-xs" type="datetime-local" value={form.cliffAt} onChange={set('cliffAt')} disabled={submitting} />
            </div>
            <div>
              <label className="label">End</label>
              <input className="input text-xs" type="datetime-local" value={form.endAt} onChange={set('endAt')} disabled={submitting} />
            </div>
          </div>

          {/* Duration summary */}
          {durationSecs > 0n && (
            <div className="rounded-lg bg-slate-800/60 px-4 py-3 text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Total duration</span>
                <span className="text-slate-200">{durationDays.toFixed(1)} days</span>
              </div>
              {amountNum > 0 && durationSecs > 0n && (
                <div className="flex justify-between">
                  <span>Rate</span>
                  <span className="text-slate-200">
                    {(amountNum / (Number(durationSecs))).toExponential(3)} tokens/sec
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <ul className="text-xs text-yellow-400 space-y-1">
            {errors.map((e, i) => <li key={i}>⚠ {e}</li>)}
          </ul>
        )}

        {error && (
          <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button type="submit" disabled={!walletAddress || !isValid || submitting} className="btn-primary w-full py-3">
          {submitting ? 'Creating Stream…' : 'Create Stream on-chain'}
        </button>
      </form>
    </div>
  );
}
