'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Upload,
  FileText,
  Mail,
  Settings,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { href: '/',         label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/upload',   label: 'Upload',     icon: Upload },
  { href: '/invoices', label: 'Invoices',   icon: FileText },
  { href: '/connect',  label: 'Connect',    icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 h-screen bg-carbon border-r border-border flex flex-col">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-acid flex items-center justify-center">
            <Zap size={14} className="text-void" fill="currentColor" />
          </div>
          <span className="font-display font-700 text-white text-lg tracking-tight">
            Invoxa
          </span>
        </div>
        <p className="text-2xs text-dim mt-1 pl-9">Invoice Intelligence</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group',
                active
                  ? 'bg-acid/10 text-acid'
                  : 'text-dim hover:text-bright hover:bg-surface'
              )}
            >
              <Icon
                size={16}
                className={clsx(
                  'shrink-0',
                  active ? 'text-acid' : 'text-muted group-hover:text-mid'
                )}
              />
              <span className={clsx('font-body', active && 'font-500')}>
                {label}
              </span>
              {active && (
                <ChevronRight size={12} className="ml-auto text-acid/50" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Xero Status Footer */}
      <div className="px-4 pb-5">
        <div className="bg-surface border border-border rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-xero animate-pulse-acid" />
            <span className="text-2xs font-mono text-xero">XERO LIVE</span>
          </div>
          <p className="text-2xs text-dim leading-snug">
            Last sync: <span className="text-mid">2 min ago</span>
          </p>
          <p className="text-2xs text-dim mt-0.5">
            Tenant: <span className="text-mid">Acme UK Ltd</span>
          </p>
        </div>
      </div>
    </aside>
  );
}
