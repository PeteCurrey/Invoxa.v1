'use client';

import { motion } from 'framer-motion';
import { Upload, Camera, Mail, Info } from 'lucide-react';
import { UploadZone } from '@/components/UploadZone';
import { clsx } from 'clsx';
import { useState } from 'react';

type Tab = 'upload' | 'scan' | 'gmail';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'upload', label: 'File Upload',  icon: Upload },
  { id: 'scan',   label: 'Camera Scan', icon: Camera },
  { id: 'gmail',  label: 'Gmail Inbox', icon: Mail },
];

export default function UploadPage() {
  const [tab, setTab] = useState<Tab>('upload');

  return (
    <div className="p-8 max-w-3xl space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <p className="text-2xs font-mono text-dim uppercase tracking-widest">
          Ingest · Bulk Processing
        </p>
        <h1 className="font-display text-3xl text-white font-700 tracking-tight">
          Add Invoices
        </h1>
        <p className="text-sm text-dim">
          Upload files, scan physical invoices, or let AI pull them from your Gmail inbox.
          All invoices are automatically parsed and queued for Xero.
        </p>
      </motion.div>

      {/* Tab Switcher */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-1 p-1 bg-carbon border border-border rounded-xl w-fit"
      >
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all duration-150',
              tab === id
                ? 'bg-surface text-bright shadow-sm'
                : 'text-dim hover:text-mid'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </motion.div>

      {/* Tab Content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {tab === 'upload' && (
          <div className="space-y-4">
            <UploadZone />

            {/* Tips */}
            <div className="flex gap-3 p-4 bg-acid/5 border border-acid/15 rounded-xl">
              <Info size={14} className="text-acid shrink-0 mt-0.5" />
              <div className="text-xs text-mid space-y-1">
                <p className="text-bright font-500">Supported formats</p>
                <p>PDF, JPG, PNG, HEIC, WebP. Max 20MB per file, up to 200 files per batch.</p>
                <p>AI will extract: supplier name, invoice number, date, line items, VAT, and totals.</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'scan' && (
          <div className="space-y-4">
            {/* Scan target */}
            <div className="relative border-2 border-dashed border-border rounded-2xl overflow-hidden bg-surface/30 aspect-video flex items-center justify-center">
              {/* Corner guides */}
              {['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'bottom-3 right-3'].map(
                (pos, i) => (
                  <div
                    key={i}
                    className={`absolute ${pos} w-8 h-8 border-2 border-acid rounded-sm opacity-60`}
                    style={{
                      borderRight: pos.includes('left')  ? 'none' : undefined,
                      borderLeft:  pos.includes('right') ? 'none' : undefined,
                      borderBottom:pos.includes('top')   ? 'none' : undefined,
                      borderTop:   pos.includes('bottom')? 'none' : undefined,
                    }}
                  />
                )
              )}

              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-carbon border border-border flex items-center justify-center mx-auto">
                  <Camera size={28} className="text-amber" />
                </div>
                <div>
                  <p className="font-display text-lg text-bright font-600">
                    Camera / Mobile Scan
                  </p>
                  <p className="text-sm text-dim mt-1">
                    Point your camera at the invoice — AI will detect and crop automatically
                  </p>
                </div>
                <label className="btn-primary inline-flex items-center gap-2 cursor-pointer">
                  <Camera size={14} />
                  Open Camera
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex gap-3 p-4 bg-amber/5 border border-amber/15 rounded-xl">
              <Info size={14} className="text-amber shrink-0 mt-0.5" />
              <p className="text-xs text-mid">
                For best results, ensure the invoice is flat, well-lit, and all four corners
                are visible. The AI uses OCR + layout analysis to extract structured data
                even from handwritten or stamp-marked invoices.
              </p>
            </div>
          </div>
        )}

        {tab === 'gmail' && (
          <div className="space-y-4">
            {/* Gmail connection card */}
            <div className="card p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-sky/10 border border-sky/20 flex items-center justify-center">
                  <Mail size={22} className="text-sky" />
                </div>
                <div>
                  <h3 className="font-display text-lg text-white font-600">
                    Gmail Auto-Scan
                  </h3>
                  <p className="text-sm text-dim">
                    AI monitors your inbox and identifies supplier invoices automatically
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky animate-pulse" />
                  <span className="text-xs font-mono text-sky">CONNECTED</span>
                </div>
              </div>

              {/* Connected account */}
              <div className="bg-carbon border border-border rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-dim font-mono uppercase tracking-wider mb-0.5">
                    Scanning Inbox
                  </p>
                  <p className="text-sm text-bright">accounts@acmeukltd.co.uk</p>
                </div>
                <button className="btn-ghost text-xs">Change</button>
              </div>

              {/* Label filters */}
              <div>
                <p className="text-xs text-dim font-mono uppercase tracking-widest mb-3">
                  Labels to Monitor
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Invoices', 'Supplier Invoices', 'Finance', 'Bills'].map((label) => (
                    <span
                      key={label}
                      className="px-3 py-1.5 bg-surface border border-border rounded-lg text-xs text-mid flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-sky" />
                      {label}
                    </span>
                  ))}
                  <button className="px-3 py-1.5 bg-surface border border-dashed border-border rounded-lg text-xs text-dim hover:text-mid transition-colors">
                    + Add label
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Pending',   value: '3',  color: 'text-sky' },
                  { label: 'Processed', value: '47', color: 'text-acid' },
                  { label: 'Ignored',   value: '12', color: 'text-dim' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-carbon border border-border rounded-xl p-3 text-center">
                    <p className={`font-display text-2xl font-700 ${color}`}>{value}</p>
                    <p className="text-2xs text-dim font-mono uppercase tracking-wider mt-1">{label}</p>
                  </div>
                ))}
              </div>

              <button className="btn-primary w-full flex items-center justify-center gap-2">
                <Mail size={14} />
                Scan Inbox Now
              </button>
            </div>

            <div className="flex gap-3 p-4 bg-sky/5 border border-sky/15 rounded-xl">
              <Info size={14} className="text-sky shrink-0 mt-0.5" />
              <p className="text-xs text-mid">
                Invoxa scans incoming emails for PDF or image attachments. Our AI identifies
                whether an attachment is a supplier invoice, extracts the data, and queues it
                for review — ignoring receipts, statements, and non-invoice documents.
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
