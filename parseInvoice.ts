import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'Invoxa — Intelligent Invoice Management',
  description: 'AI-powered supplier invoice ingestion, organisation, and Xero sync.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-void text-bright font-body antialiased">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-void">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
