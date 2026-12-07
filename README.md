# spiltshort-frontend

Next.js 15 web app for **Split Shorty** — the Continuous Revenue Splitting & Time-Vested Streaming Router on Stellar Soroban.

> Part of the [Split Shorty](https://github.com/split-shorty) GitHub Organization.
> See also: [splitshorty-contracts](https://github.com/split-shorty/splitshorty-contracts) · [splitshorty-backend](https://github.com/split-shorty/splitshorty-backend)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     spiltshort-frontend                         │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Next.js 15 App Router (React 19, TypeScript, Tailwind) │   │
│  │                                                         │   │
│  │  Pages                        Components                │   │
│  │  /                            <Nav>          (wallet)   │   │
│  │  /splits/new    ──────────▶   <AllocationBar>           │   │
│  │  /splits/claim                                          │   │
│  │  /streams/new   ──────────▶   <StreamCounter> (rAF)     │   │
│  │  /streams/claim                                         │   │
│  │  /dashboard                                             │   │
│  └─────────────────────────────────────────────────────────┘   │
│           │                              │                      │
│           ▼                              ▼                      │
│  ┌──────────────────┐       ┌──────────────────────────┐       │
│  │ Soroban RPC      │       │  splitshorty-backend API │       │
│  │ (stellar-sdk)    │       │  /api/splits /streams    │       │
│  │  simulate+sign   │       │  /api/activity /reports  │       │
│  └──────────────────┘       └──────────────────────────┘       │
│           │                                                     │
│  ┌──────────────────┐                                          │
│  │ stellar-wallets  │                                          │
│  │ -kit (Freighter) │                                          │
│  └──────────────────┘                                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Homepage with feature overview and CTA links |
| `/splits/new` | Interactive Split Builder — dynamic recipients, live 100% allocation bar, on-chain creation |
| `/splits/claim` | Split Claim Portal — view all splits, claim your share by token address |
| `/streams/new` | Stream Creator — recipient, token, amount, cliff + vesting schedule |
| `/streams/claim` | Stream Claim Portal — real-time `StreamCounter` ticking per-second, one-click Claim and Cancel |
| `/dashboard` | Indexed activity feed from backend API, paginated, with CSV/JSON download |

---

## Key Components

| Component | Purpose |
|---|---|
| `WalletContext` | Singleton `StellarWalletsKit` instance; `useWallet()` hook exposes `connect`, `disconnect`, `address`, `kit` |
| `AllocationBar` | Live basis-point allocation bar — green at exactly 10 000, red if over |
| `StreamCounter` | `requestAnimationFrame` loop computing `vested - claimed` every frame; updates the "Claimable Now" counter in real time |
| `Nav` | Sticky nav with active-route highlighting and wallet connect/disconnect |

---

## Prerequisites

| Tool | Min version |
|---|---|
| Node.js | 20 |
| [Freighter wallet](https://www.freighter.app/) browser extension | latest |

---

## Quick Start

```bash
git clone https://github.com/split-shorty/spiltshort-frontend
cd spiltshort-frontend
npm install

cp .env.example .env.local
# Edit .env.local:
#   NEXT_PUBLIC_CONTRACT_ID=<from splitshorty-contracts/deployments/testnet.json>
#   NEXT_PUBLIC_API_BASE_URL=http://localhost:3001

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_CONTRACT_ID` | — | Deployed SplitShorty contract ID on Stellar Testnet |
| `NEXT_PUBLIC_STELLAR_NETWORK` | `TESTNET` | `TESTNET` or `MAINNET` |
| `NEXT_PUBLIC_SOROBAN_RPC_URL` | testnet RPC | Soroban RPC endpoint |
| `NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE` | testnet passphrase | Stellar network passphrase |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:3001` | Backend API base URL |

---

## Building for Production

```bash
npm run build   # must pass with zero errors
npm start
```

---

## License

MIT — see [LICENSE](LICENSE).
