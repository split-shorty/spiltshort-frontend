# Contributing to spiltshort-frontend

## Setup

```bash
git clone https://github.com/split-shorty/spiltshort-frontend
cd spiltshort-frontend
npm install
cp .env.example .env.local   # fill in CONTRACT_ID
npm run dev
```

## Workflow

1. Branch off `main`: `git checkout -b feat/my-feature`
2. Make changes and verify the build passes: `npm run build`
3. TypeScript must be clean: `npm run type-check`
4. Use conventional commits:
   - `feat(frontend): ...`
   - `fix(frontend): ...`
   - `chore(frontend): ...`
5. Open a pull request against `main`.

## Project Conventions

- All UI components live in `src/components/`.
- Page files live in `src/app/<route>/page.tsx`.
- Contract interaction lives exclusively in `src/lib/contract.ts`.
- Backend API calls live exclusively in `src/lib/api.ts`.
- Wallet state is accessed only via `useWallet()` from `src/context/WalletContext.tsx`.
- Use Tailwind utility classes; avoid inline `style` props except for data-driven values (e.g. progress bar widths).
- Never commit `.env` or `.env.local`.

## Adding a New Page

1. Create `src/app/<route>/page.tsx`.
2. Add a `<NavLink>` entry in `src/components/Nav.tsx`.
3. If the page invokes the contract, add the call in `src/lib/contract.ts`.

## Reporting Issues

Open a GitHub Issue with:
- Browser and Freighter version.
- Network (Testnet/Mainnet).
- Steps to reproduce and what you expected to happen.
