'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  totalAmount: bigint;   // in stroops
  startTime: bigint;     // unix seconds
  cliffTime: bigint;     // unix seconds
  endTime: bigint;       // unix seconds
  claimedAmount: bigint; // stroops already claimed
  isEnded: boolean;
  /** 7 decimals for XLM/USDC; pass 0 for integer tokens */
  decimals?: number;
}

function computeVested(
  totalAmount: bigint,
  startTime: bigint,
  cliffTime: bigint,
  endTime: bigint,
  now: bigint,
): bigint {
  if (now < cliffTime) return 0n;
  if (now >= endTime)  return totalAmount;
  const elapsed  = now - startTime;
  const duration = endTime - startTime;
  return (totalAmount * elapsed) / duration;
}

function formatToken(stroops: bigint, decimals: number): string {
  if (decimals === 0) return stroops.toString();
  const factor = BigInt(10 ** decimals);
  const whole  = stroops / factor;
  const frac   = stroops % factor;
  return `${whole}.${frac.toString().padStart(decimals, '0')}`;
}

export default function StreamCounter({
  totalAmount,
  startTime,
  cliffTime,
  endTime,
  claimedAmount,
  isEnded,
  decimals = 7,
}: Props) {
  const [claimable, setClaimable] = useState(0n);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (isEnded) {
      setClaimable(0n);
      return;
    }

    function tick() {
      const now = BigInt(Math.floor(Date.now() / 1000));
      const vested = computeVested(totalAmount, startTime, cliffTime, endTime, now);
      const unclaimed = vested > claimedAmount ? vested - claimedAmount : 0n;
      setClaimable(unclaimed);
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [totalAmount, startTime, cliffTime, endTime, claimedAmount, isEnded]);

  const pctVested =
    totalAmount > 0n
      ? Math.min(
          100,
          Number(
            ((claimedAmount + claimable) * 10_000n) / totalAmount,
          ) / 100,
        )
      : 0;

  return (
    <div className="space-y-3">
      {/* Big ticking counter */}
      <div className="text-center">
        <p className="text-xs uppercase tracking-widest text-slate-500 mb-1">Claimable Now</p>
        <p className="font-mono text-3xl font-bold tabular-nums text-green-400">
          {formatToken(claimable, decimals)}
        </p>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Vested</span>
          <span>{pctVested.toFixed(2)}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-brand-500 transition-none"
            style={{ width: `${pctVested}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-600">
          <span>Claimed: {formatToken(claimedAmount, decimals)}</span>
          <span>Total: {formatToken(totalAmount, decimals)}</span>
        </div>
      </div>
    </div>
  );
}
