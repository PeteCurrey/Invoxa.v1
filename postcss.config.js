'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle, ExternalLink, FileText } from 'lucide-react';
import type { SupplierInvoice } from '@/lib/types';
import { StatusBadge } from './StatusBadge';
import { SourceBadge } from './SourceBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { clsx } from 'clsx';

interface InvoiceDrawerProps {
  invoice: SupplierInvoice | null;
  onClose: () => void;
  onApprove?: (id: string) => void;
  onSyncToXero?: (id: string) => void;
}

export function InvoiceDrawer({
  invoice,
  onClose,
  onApprove,
  onSyncToXero,
}: InvoiceDrawerProps) {
  return (
    <AnimatePresence>
      {invoice && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-void/70 backdrop-blur-sm z-40"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-carbon border-l border-border z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-border flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <SourceBadge source={invoice.source} />
                  <span className="text-dim">·</span>
                  <StatusBadge status={invoice.status} />
                </div>
                <h2 className="font-display text-xl text-white font-600">
                  {invoice.supplierName ?? 'Unknown Supplier'}
                </h2>
                <p className="text-xs font-mono text-dim mt-0.5">
                  {invoice.invoiceNumber ?? 'No invoice number'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-surface text-dim hover:text-bright transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Key financials */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-surface border border-border rounded-xl p-3 text-center">
                  <p className="text-2xs font-mono text-dim uppercase tracking-wider mb-1">Subtotal</p>
                  <p className="font-mono text-sm text-bright font-500">
                    {invoice.subtotal != null ? formatCurrency(invoice.subtotal, invoice.currency) : '—'}
                  </p>
                </div>
                <div className="bg-surface border border-border rounded-xl p-3 text-center">
                  <p className="text-2xs font-mono text-dim uppercase tracking-wider mb-1">VAT</p>
                  <p className="font-mono text-sm text-amber font-500">
                    {invoice.vatAmount != null ? formatCurrency(invoice.vatAmount, invoice.currency) : '—'}
                  </p>
                </div>
                <div className="bg-acid/10 border border-acid/20 rounded-xl p-3 text-center">
                  <p className="text-2xs font-mono text-dim uppercase tracking-wider mb-1">Total</p>
                  <p className="font-mono text-sm text-acid font-600">
                    {invoice.totalAmount != null ? formatCurrency(invoice.totalAmount, invoice.currency) : '—'}
                  </p>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Invoice Date" value={invoice.invoiceDate ? formatDate(invoice.invoiceDate) : '—'} />
                <Field label="Due Date"     value={invoice.dueDate     ? formatDate(invoice.dueDate)     : '—'} />
                <Field label="Financial Year" value={invoice.financialYear} />
                <Field
                  label="AI Confidence"
                  value={
                    invoice.confidenceScore != null
                      ? `${Math.round(invoice.confidenceScore * 100)}%`
                      : '—'
                  }
                  accent={
                    (invoice.confidenceScore ?? 0) >= 0.9 ? 'acid' :
                    (invoice.confidenceScore ?? 0) >= 0.7 ? 'amber' : 'coral'
                  }
                />
              </div>

              {/* Supplier details */}
              {(invoice.supplierVatNumber) && (
                <div className="border-t border-border pt-4 space-y-2">
                  <p className="text-2xs font-mono text-dim uppercase tracking-widest">Supplier</p>
                  {invoice.supplierVatNumber && (
                    <Field label="VAT Number" value={invoice.supplierVatNumber} mono />
                  )}
                </div>
              )}

              {/* Line items */}
              {invoice.lineItems && invoice.lineItems.length > 0 && (
                <div className="border-t border-border pt-4 space-y-2">
                  <p className="text-2xs font-mono text-dim uppercase tracking-widest">
                    Line Items ({invoice.lineItems.length})
                  </p>
                  <div className="space-y-2">
                    {invoice.lineItems.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start justify-between gap-3 py-2.5 px-3 bg-surface border border-border rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-bright truncate">{item.description}</p>
                          {(item.quantity || item.unitPrice) && (
                            <p className="text-2xs text-dim font-mono mt-0.5">
                              {item.quantity && `×${item.quantity}`}
                              {item.unitPrice && ` @ ${formatCurrency(item.unitPrice, invoice.currency)}`}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-mono text-bright shrink-0">
                          {formatCurrency(item.amount, invoice.currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* File info */}
              <div className="border-t border-border pt-4">
                <div className="flex items-center gap-2 p-3 bg-surface border border-border rounded-xl">
                  <FileText size={14} className="text-dim" />
                  <span className="text-xs text-mid truncate flex-1">{invoice.fileName}</span>
                </div>
              </div>

              {/* Notes */}
              {invoice.notes && (
                <div className="border-t border-border pt-4">
                  <p className="text-2xs font-mono text-dim uppercase tracking-widest mb-2">Notes</p>
                  <p className="text-xs text-mid leading-relaxed">{invoice.notes}</p>
                </div>
              )}

              {/* Xero info */}
              {invoice.xeroInvoiceId && (
                <div className="border-t border-border pt-4 flex items-center justify-between">
                  <div>
                    <p className="text-2xs font-mono text-xero uppercase tracking-widest">Xero Bill</p>
                    <p className="text-xs font-mono text-mid mt-0.5">{invoice.xeroInvoiceId}</p>
                  </div>
                  <a
                    href={`https://go.xero.com/AccountsPayable/View.aspx?InvoiceID=${invoice.xeroInvoiceId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-xero hover:text-xero/80 transition-colors"
                  >
                    View in Xero <ExternalLink size={11} />
                  </a>
                </div>
              )}
            </div>

            {/* Actions footer */}
            {(invoice.status === 'pending_review' || invoice.status === 'approved') && (
              <div className="px-6 py-4 border-t border-border flex gap-2">
                {invoice.status === 'pending_review' && onApprove && (
                  <button
                    onClick={() => onApprove(invoice.id)}
                    className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm"
                  >
                    <CheckCircle size={14} />
                    Approve
                  </button>
                )}
                {invoice.status === 'approved' && onSyncToXero && (
                  <button
                    onClick={() => onSyncToXero(invoice.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-500 bg-xero/15 border border-xero/25 text-xero hover:bg-xero/25 transition-colors"
                  >
                    <Send size={14} />
                    Post to Xero
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function Field({
  label,
  value,
  mono = false,
  accent,
}: {
  label: string;
  value: string;
  mono?: boolean;
  accent?: 'acid' | 'amber' | 'coral';
}) {
  const COLOR = { acid: 'text-acid', amber: 'text-amber', coral: 'text-coral' };

  return (
    <div className="bg-surface border border-border rounded-xl px-4 py-3">
      <p className="text-2xs font-mono text-dim uppercase tracking-widest mb-1">{label}</p>
      <p
        className={clsx(
          'text-sm',
          mono ? 'font-mono' : '',
          accent ? COLOR[accent] : 'text-bright'
        )}
      >
        {value}
      </p>
    </div>
  );
}
