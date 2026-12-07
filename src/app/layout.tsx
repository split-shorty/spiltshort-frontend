import type { Metadata } from 'next';
import './globals.css';
import { WalletProvider } from '@/context/WalletContext';
import Nav from '@/components/Nav';

export const metadata: Metadata = {
  title: 'Split Shorty — Revenue Splitting & Streaming on Stellar',
  description:
    'Open-source continuous revenue splitting and time-vested token streaming built on Stellar Soroban.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <WalletProvider>
          <Nav />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <footer className="mt-16 border-t border-slate-800 py-6 text-center text-xs text-slate-600">
            Split Shorty — built on{' '}
            <a href="https://stellar.org" className="text-brand-500 hover:underline" target="_blank" rel="noreferrer">
              Stellar
            </a>{' '}
            · MIT License
          </footer>
        </WalletProvider>
      </body>
    </html>
  );
}
