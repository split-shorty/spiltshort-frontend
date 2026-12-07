import { API_BASE_URL, EXPLORER_BASE } from './config';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface LedgerEvent {
  id: string;
  eventType: string;
  ledger: number;
  timestamp: string;
  txHash: string;
  contractId: string;
  splitId: string | null;
  streamId: string | null;
  payload: Record<string, string>;
}

export interface ActivityResponse {
  events: LedgerEvent[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface SplitRecipient {
  id: string;
  address: string;
  bps: number;
}

export interface Split {
  id: string;
  adminAddress: string;
  createdAt: string;
  recipients: SplitRecipient[];
}

export interface Stream {
  id: string;
  senderAddress: string;
  recipientAddress: string;
  tokenAddress: string;
  totalAmount: string;
  startTime: string;
  cliffTime: string;
  endTime: string;
  isEnded: boolean;
  createdAt: string;
}

// ── Fetch helpers ─────────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

export async function fetchActivity(
  address: string,
  page = 1,
  limit = 50,
): Promise<ActivityResponse> {
  return get<ActivityResponse>(
    `/api/activity/${address}?page=${page}&limit=${limit}`,
  );
}

export async function fetchSplits(address: string): Promise<{ splits: Split[] }> {
  return get<{ splits: Split[] }>(`/api/splits/${address}`);
}

export async function fetchStreams(
  address: string,
): Promise<{ outgoing: Stream[]; incoming: Stream[] }> {
  return get<{ outgoing: Stream[]; incoming: Stream[] }>(`/api/streams/${address}`);
}

export function exportUrl(address: string, format: 'csv' | 'json') {
  return `${API_BASE_URL}/api/reports/${address}/export?format=${format}`;
}

export function txExplorerUrl(txHash: string) {
  return `${EXPLORER_BASE}/tx/${txHash}`;
}
