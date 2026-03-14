'use client';

import { motion } from 'framer-motion';
import {
  FileText,
  Eye,
  CheckCircle,
  PoundSterling,
  Mail,
  Loader2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { InvoiceTable } from '@/components/InvoiceTable';
import { MOCK_INVOICES, MOCK_STATS, formatCurrency, getCurrentFY, getFYLabel } from '@/lib/utils';
import Link from 'next/link';

const RECENT = MOCK_INVOICES.slice(0, 5);

export default function DashboardPage() {
  const fy = getCurrentFY();
  const fyLabel = getFYLabel(fy);

  return (
    <div className="p-8 space-y-8 max-w-6xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-end justify-between"
      >
        <div>
          <p className="text-2xs font-mono text-dim uppercase tracking-widest mb-1">
            {fyLabel} · Overview
          </p>
          <h1 className="font-display text-3xl text-white font-700 tracking-tight">
            Invoice Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/upload"
            className="btn-primary flex items-center gap-2"
          >
            <FileText size={14} />
            Upload Invoices
          </Link>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Invoices"
          value={MOCK_STATS.totalInvoices}
          sub="This financial year"
          icon={FileText}
          accent="acid"
          delay={0}
        />
        <StatCard
          label="Pending Review"
          value={MOCK_STATS.pendingReview}
          sub="Awaiting your approval"
          icon={Eye}
          accent="sky"
          delay={0.05}
        />
        <StatCard
          label="Posted to Xero"
          value={MOCK_STATS.postedThisMonth}
          sub="This month"
          icon={CheckCircle}
          accent="xero"
          delay={0.1}
        />
        <StatCard
          label="Total Value"
          value={formatCurrency(MOCK_STATS.totalValueThisYear)}
          sub={`All invoices · ${fyLabel}`}
          icon={PoundSterling}
          accent="amber"
          delay={0.15}
        />
        <StatCard
          label="Gmail Queue"
          value={MOCK_STATS.gmailPending}
          sub="Unprocessed inbox invoices"
          icon={Mail}
          accent="sky"
          delay={0.2}
        />
        <StatCard
          label="Processing Now"
          value={MOCK_STATS.processingNow}
          sub="AI parsing in progress"
          icon={Loader2}
          accent="amber"
          delay={0.25}
        />
      </div>

      {/* FY Breakdown Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-2xs font-mono text-dim uppercase tracking-widest mb-1">
              Financial Year Progress
            </p>
            <h3 className="font-display text-lg text-white font-600">
              {fyLabel} — Invoice Value
            </h3>
          </div>
          <TrendingUp size={18} className="text-acid" />
        </div>

        {/* Simple visual breakdown by status */}
        <div className="space-y-3">
          {[
            { label: 'Posted to Xero', pct: 34, color: 'bg-xero', value: '£2,583' },
            { label: 'Approved',       pct: 16, color: 'bg-acid', value: '£1,104' },
            { label: 'Pending Review', pct: 39, color: 'bg-sky',  value: '£16,920' },
            { label: 'Processing',     pct: 11, color: 'bg-amber',value: '£10,200' },
          ].map(({ label, pct, color, value }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="w-28 text-xs text-dim text-right shrink-0">{label}</span>
              <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${color}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: 0.5 + pct * 0.01, duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <span className="w-20 text-xs font-mono text-mid shrink-0">{value}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Recent Invoices */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="card overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-display text-base text-white font-600">
            Recent Invoices
          </h3>
          <Link
            href="/invoices"
            className="flex items-center gap-1.5 text-xs text-acid hover:text-acid-dim transition-colors"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>
        <InvoiceTable invoices={RECENT} compact />
      </motion.div>
    </div>
  );
}
