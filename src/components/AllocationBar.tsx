'use client';

interface Props {
  total: number; // sum of bps entered (0–10000+)
}

export default function AllocationBar({ total }: Props) {
  const pct = Math.min(total / 100, 100); // clamp to 100%
  const over = total > 10_000;
  const exact = total === 10_000;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-slate-400">
        <span>Allocation</span>
        <span className={over ? 'text-red-400 font-semibold' : exact ? 'text-green-400 font-semibold' : ''}>
          {(total / 100).toFixed(2)}% / 100.00%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-200 ${
            over ? 'bg-red-500' : exact ? 'bg-green-500' : 'bg-brand-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {over && (
        <p className="text-xs text-red-400">
          Total exceeds 100% by {((total - 10_000) / 100).toFixed(2)}%
        </p>
      )}
      {!over && total < 10_000 && (
        <p className="text-xs text-slate-500">
          {((10_000 - total) / 100).toFixed(2)}% remaining to allocate
        </p>
      )}
    </div>
  );
}
