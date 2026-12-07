'use client';

import { useEffect, useState, useCallback } from 'react';
import { useWallet } from '@/context/WalletContext';
import {
  fetchActivity,
  exportUrl,
  txExplorerUrl,
  type LedgerEvent,
} from '@/lib/api';

const EVENT_COLORS: Record<string, string> = {
  SplitCreated:    'bg-brand-900 text-brand-300',
  SplitDeposited:  'bg-green-950 text-green-400',
  SplitClaimed:    'bg-teal-950 text-teal-400',
  StreamCreated:   'bg-purple-950 text-purple-400',
  StreamClaimed:   'bg-indigo-950 text-indigo-400',
  StreamCancelled: 'bg-red-950 text-red-400',
};

function EventBadge({ type }: { type: string }) {
  const cls = EVENT_COLORS[type] ?? 'bg-slate-800 text-slate-400';
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${cls}`}>
      {type}
    </span>
  );
}

function formatTs(ts: string) {
  const ms = Number(ts) * 1000;
  return new Date(ms).toLocaleString();
}

function shortHash(hash: string) {
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}

export default function DashboardPage() {
  const { address, connect } = useWallet();

  const [events, setEvents] = useState<LedgerEvent[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, pages: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (page: number) => {
      if (!address) return;
      setLoading(true);
      setError(null);
      try {
        const data = await fetchActivity(address, page, 50);
        setEvents(data.events);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load activity');
      } finally {
        setLoading(false);
      }
    },
    [address],
  );

  useEffect(() => {
    if (address) load(1);
  }, [address, load]);

  if (!address) {
    return (
      <div className="card max-w-md mx-auto text-center space-y-4 mt-16">
        <p className="text-slate-400">Connect your wallet to view your dashboard.</p>
        <button onClick={connect} className="btn-primary">Connect Wallet</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5 font-mono">
            {address.slice(0, 8)}…{address.slice(-8)}
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href={exportUrl(address, 'csv')}
            download
            className="btn-secondary text-sm"
          >
            ⬇ Download CSV
          </a>
          <a
            href={exportUrl(address, 'json')}
            download
            className="btn-secondary text-sm"
          >
            ⬇ Download JSON
          </a>
        </div>
      </div>

      {/* Activity table */}
      <div className="card overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Activity</h2>
          <span className="text-xs text-slate-500">{pagination.total} events</span>
        </div>

        {loading && (
          <div className="text-center py-12 text-slate-500">Loading…</div>
        )}

        {error && (
          <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="text-center py-12 text-slate-600 text-sm">
            No events yet. Create a split or deposit into one to get started.
          </div>
        )}

        {!loading && events.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-500 uppercase tracking-wide">
                <th className="pb-2 text-left">Date</th>
                <th className="pb-2 text-left">Type</th>
                <th className="pb-2 text-left hidden sm:table-cell">Amount</th>
                <th className="pb-2 text-left hidden md:table-cell">Tx</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id} className="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 pr-4 text-slate-400 whitespace-nowrap text-xs">
                    {formatTs(ev.timestamp)}
                  </td>
                  <td className="py-2.5 pr-4">
                    <EventBadge type={ev.eventType} />
                  </td>
                  <td className="py-2.5 pr-4 hidden sm:table-cell font-mono text-xs text-slate-300">
                    {ev.payload['amount'] ?? ev.payload['total_amount'] ?? '—'}
                  </td>
                  <td className="py-2.5 hidden md:table-cell">
                    <a
                      href={txExplorerUrl(ev.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs text-brand-500 hover:text-brand-400"
                    >
                      {shortHash(ev.txHash)}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            <button
              onClick={() => load(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="btn-secondary text-xs px-3 py-1"
            >
              ← Prev
            </button>
            <span className="text-xs text-slate-500 self-center">
              {pagination.page} / {pagination.pages}
            </span>
            <button
              onClick={() => load(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages || loading}
              className="btn-secondary text-xs px-3 py-1"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
