'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Search, Filter, Download, Send } from 'lucide-react';
import { InvoiceTable } from '@/components/InvoiceTable';
import { MOCK_INVOICES, MOCK_FINANCIAL_YEARS, formatCurrency } from '@/lib/utils';
import type { InvoiceStatus, InvoiceSource } from '@/lib/types';
import { clsx } from 'clsx';

const ALL_STATUSES: { value: InvoiceStatus | 'all'; label: string }[] = [
  { value: 'all',            label: 'All'        },
  { value: 'pending_review', label: 'Pending'    },
  { value: 'approved',       label: 'Approved'   },
  { value: 'posted_to_xero', label: 'In Xero'   },
  { value: 'processing',     label: 'Processing' },
  { value: 'error',          label: 'Error'      },
];

const ALL_SOURCES: { value: InvoiceSource | 'all'; label: string }[] = [
  { value: 'all',    label: 'All Sources' },
  { value: 'upload', label: 'Upload'      },
  { value: 'scan',   label: 'Scan'        },
  { value: 'gmail',  label: 'Gmail'       },
];

export default function InvoicesPage() {
  const [search, setSearch]   = useState('');
  const [fy, setFY]           = useState<string>('all');
  const [status, setStatus]   = useState<InvoiceStatus | 'all'>('all');
  const [source, setSource]   = useState<InvoiceSource | 'all'>('all');

  const filtered = MOCK_INVOICES.filter((inv) => {
    if (search && !inv.supplierName?.toLowerCase().includes(search.toLowerCase()) &&
                 !inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase())) return false;
    if (fy !== 'all'     && inv.financialYear !== fy) return false;
    if (status !== 'all' && inv.status        !== status) return false;
    if (source !== 'all' && inv.source        !== source) return false;
    return true;
  });

  const totalFiltered = filtered.reduce((s, i) => s + (i.totalAmount ?? 0), 0);

  return (
    <div className="p-8 space-y-6 max-w-7xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-end justify-between"
      >
        <div>
          <p className="text-2xs font-mono text-dim uppercase tracking-widest mb-1">
            Supplier Invoices · All Records
          </p>
          <h1 className="font-display text-3xl text-white font-700 tracking-tight">
            Invoices
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost flex items-center gap-2 text-xs">
            <Download size={13} />
            Export CSV
          </button>
          <button className="btn-primary flex items-center gap-2 text-xs">
            <Send size={13} />
            Sync All to Xero
          </button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-3 items-center"
      >
        {/* Search */}
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input
            type="text"
            placeholder="Search supplier or invoice no."
            className="input-field w-full pl-8 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* FY */}
        <select
          className="input-field text-xs pr-8 cursor-pointer"
          value={fy}
          onChange={(e) => setFY(e.target.value)}
        >
          <option value="all">All Years</option>
          {MOCK_FINANCIAL_YEARS.map((y) => (
            <option key={y.id} value={y.id}>{y.label}</option>
          ))}
        </select>

        {/* Status pills */}
        <div className="flex gap-1">
          {ALL_STATUSES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatus(value)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs transition-all duration-150 font-mono',
                status === value
                  ? 'bg-acid/15 text-acid border border-acid/25'
                  : 'bg-surface text-dim hover:text-mid border border-border'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Source pills */}
        <div className="flex gap-1">
          {ALL_SOURCES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setSource(value)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs transition-all duration-150 font-mono',
                source === value
                  ? 'bg-sky/15 text-sky border border-sky/25'
                  : 'bg-surface text-dim hover:text-mid border border-border'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex items-center gap-6 px-4 py-3 bg-carbon border border-border rounded-xl text-xs font-mono"
      >
        <span className="text-dim">
          Showing <span className="text-bright">{filtered.length}</span> invoices
        </span>
        <span className="text-border">|</span>
        <span className="text-dim">
          Total value: <span className="text-amber font-500">{formatCurrency(totalFiltered)}</span>
        </span>
        <span className="text-border">|</span>
        <span className="text-dim">
          Pending review:{' '}
          <span className="text-sky font-500">
            {filtered.filter((i) => i.status === 'pending_review').length}
          </span>
        </span>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card overflow-hidden"
      >
        <InvoiceTable invoices={filtered} />
      </motion.div>
    </div>
  );
}
