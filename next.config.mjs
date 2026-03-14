'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Settings,
  Shield,
  Zap,
  Mail,
  ExternalLink,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
} from 'lucide-react';
import { clsx } from 'clsx';

interface ConnectionState {
  xero: {
    connected: boolean;
    tenantName?: string;
    tenantId?: string;
    autoPost: boolean;
    defaultAccountCode: string;
    lastSync?: string;
  };
  gmail: {
    connected: boolean;
    email?: string;
    scanEnabled: boolean;
    labels: string[];
    lastScan?: string;
  };
}

const DEFAULT_STATE: ConnectionState = {
  xero: {
    connected:          false,
    autoPost:           false,
    defaultAccountCode: '300',
  },
  gmail: {
    connected:   false,
    scanEnabled: true,
    labels:      ['Invoices', 'Supplier Invoices', 'Finance'],
  },
};

export default function ConnectPage() {
  const params = useSearchParams();
  const [state, setState]   = useState<ConnectionState>(DEFAULT_STATE);
  const [loading, setLoading] = useState<'xero' | 'gmail' | null>(null);
  const [toast, setToast]   = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [newLabel, setNewLabel] = useState('');

  // Handle OAuth callback redirects
  useEffect(() => {
    const xeroStatus = params.get('xero');
    const gmailStatus = params.get('gmail');

    if (xeroStatus === 'connected') {
      setState((s) => ({
        ...s,
        xero: {
          ...s.xero,
          connected:  true,
          tenantName: decodeURIComponent(params.get('tenantName') ?? ''),
          tenantId:   params.get('tenantId') ?? '',
          lastSync:   new Date().toISOString(),
        },
      }));
      showToast('Xero connected successfully', 'success');
    } else if (xeroStatus === 'error') {
      showToast(`Xero connection failed: ${params.get('reason') ?? 'unknown error'}`, 'error');
    }

    if (gmailStatus === 'connected') {
      setState((s) => ({
        ...s,
        gmail: {
          ...s.gmail,
          connected: true,
          email:     decodeURIComponent(params.get('email') ?? ''),
          lastScan:  new Date().toISOString(),
        },
      }));
      showToast('Gmail connected successfully', 'success');
    } else if (gmailStatus === 'error') {
      showToast(`Gmail connection failed: ${params.get('reason') ?? 'unknown error'}`, 'error');
    }
  }, [params]);

  function showToast(msg: string, type: 'success' | 'error') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }

  async function connectXero() {
    setLoading('xero');
    try {
      const res  = await fetch('/api/xero?action=auth-url');
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch {
      showToast('Could not reach Xero. Check your credentials.', 'error');
    } finally {
      setLoading(null);
    }
  }

  async function connectGmail() {
    setLoading('gmail');
    try {
      const res  = await fetch('/api/gmail?action=auth-url');
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch {
      showToast('Could not reach Google. Check your credentials.', 'error');
    } finally {
      setLoading(null);
    }
  }

  async function triggerGmailScan() {
    setLoading('gmail');
    try {
      const res  = await fetch('/api/gmail', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ labels: state.gmail.labels }),
      });
      const data = await res.json();
      showToast(`Scan complete: ${data.processed} invoices found`, 'success');
    } catch {
      showToast('Scan failed. Check Gmail connection.', 'error');
    } finally {
      setLoading(null);
    }
  }

  function addLabel() {
    const label = newLabel.trim();
    if (label && !state.gmail.labels.includes(label)) {
      setState((s) => ({
        ...s,
        gmail: { ...s.gmail, labels: [...s.gmail.labels, label] },
      }));
      setNewLabel('');
    }
  }

  function removeLabel(label: string) {
    setState((s) => ({
      ...s,
      gmail: { ...s.gmail, labels: s.gmail.labels.filter((l) => l !== label) },
    }));
  }

  return (
    <div className="p-8 max-w-3xl space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <p className="text-2xs font-mono text-dim uppercase tracking-widest">
          Integrations · OAuth 2.0
        </p>
        <h1 className="font-display text-3xl text-white font-700 tracking-tight">
          Connect Services
        </h1>
        <p className="text-sm text-dim">
          Link Xero for invoice posting and Gmail for automatic inbox scanning.
          All connections use OAuth 2.0 — your credentials are never stored.
        </p>
      </motion.div>

      {/* ── Xero Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card overflow-hidden"
      >
        {/* Card header */}
        <div className="px-6 py-5 border-b border-border flex items-center gap-4">
          {/* Xero logo mark */}
          <div className="w-12 h-12 rounded-2xl bg-xero/10 border border-xero/25 flex items-center justify-center shrink-0">
            <span className="font-display text-xero text-xl font-700">X</span>
          </div>
          <div className="flex-1">
            <h2 className="font-display text-lg text-white font-600">Xero Accounting</h2>
            <p className="text-xs text-dim">
              Post approved invoices directly as bills in your Xero organisation
            </p>
          </div>
          <ConnectionPill connected={state.xero.connected} />
        </div>

        <div className="px-6 py-5 space-y-5">
          {state.xero.connected ? (
            <>
              {/* Tenant info */}
              <div className="grid grid-cols-2 gap-3">
                <InfoBlock label="Organisation" value={state.xero.tenantName ?? '—'} />
                <InfoBlock
                  label="Last Sync"
                  value={state.xero.lastSync
                    ? new Date(state.xero.lastSync).toLocaleString('en-GB')
                    : 'Never'}
                />
              </div>

              {/* Auto-post toggle */}
              <div className="flex items-center justify-between py-3 border-t border-border">
                <div>
                  <p className="text-sm text-bright font-500">Auto-post to Xero</p>
                  <p className="text-xs text-dim mt-0.5">
                    Automatically post invoices after AI approval, skipping manual review
                  </p>
                </div>
                <button
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      xero: { ...s.xero, autoPost: !s.xero.autoPost },
                    }))
                  }
                  className="text-acid"
                >
                  {state.xero.autoPost ? (
                    <ToggleRight size={28} />
                  ) : (
                    <ToggleLeft size={28} className="text-muted" />
                  )}
                </button>
              </div>

              {/* Default account code */}
              <div className="flex items-center justify-between border-t border-border pt-3">
                <div>
                  <p className="text-sm text-bright font-500">Default Account Code</p>
                  <p className="text-xs text-dim mt-0.5">
                    Xero account code applied when not specified on the invoice
                  </p>
                </div>
                <input
                  type="text"
                  value={state.xero.defaultAccountCode}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      xero: { ...s.xero, defaultAccountCode: e.target.value },
                    }))
                  }
                  className="input-field w-24 text-center font-mono text-sm"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2 border-t border-border pt-4">
                <button
                  onClick={connectXero}
                  className="btn-ghost flex items-center gap-2 text-xs"
                >
                  <RefreshCw size={12} />
                  Reconnect
                </button>
                <a
                  href="https://go.xero.com/organisationlogin/default.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost flex items-center gap-2 text-xs"
                >
                  <ExternalLink size={12} />
                  Open Xero
                </a>
              </div>
            </>
          ) : (
            <div className="py-4 space-y-4">
              <div className="flex gap-3">
                {[
                  { icon: Shield, text: 'Read/write access to Bills and Contacts only' },
                  { icon: Zap,    text: 'Auto-create suppliers as Xero Contacts' },
                  { icon: Settings, text: 'Map line items to your chart of accounts' },
                ].map(({ icon: Icon, text }, i) => (
                  <div key={i} className="flex-1 bg-carbon border border-border rounded-xl p-3 space-y-2">
                    <Icon size={14} className="text-xero" />
                    <p className="text-xs text-dim leading-snug">{text}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={connectXero}
                disabled={loading === 'xero'}
                className="btn-primary w-full flex items-center justify-center gap-2"
                style={{ background: '#13B5EA', color: '#000' }}
              >
                {loading === 'xero' ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <ArrowRight size={14} />
                )}
                Connect to Xero
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* ── Gmail Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-border flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky/10 border border-sky/25 flex items-center justify-center shrink-0">
            <Mail size={20} className="text-sky" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-lg text-white font-600">Gmail Inbox Scanner</h2>
            <p className="text-xs text-dim">
              AI monitors your inbox and extracts supplier invoices automatically
            </p>
          </div>
          <ConnectionPill connected={state.gmail.connected} />
        </div>

        <div className="px-6 py-5 space-y-5">
          {state.gmail.connected ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <InfoBlock label="Connected Inbox" value={state.gmail.email ?? '—'} />
                <InfoBlock
                  label="Last Scan"
                  value={state.gmail.lastScan
                    ? new Date(state.gmail.lastScan).toLocaleString('en-GB')
                    : 'Never'}
                />
              </div>

              {/* Scan toggle */}
              <div className="flex items-center justify-between py-3 border-t border-border">
                <div>
                  <p className="text-sm text-bright font-500">Auto-scan enabled</p>
                  <p className="text-xs text-dim mt-0.5">
                    Scan inbox every hour for new invoice attachments
                  </p>
                </div>
                <button
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      gmail: { ...s.gmail, scanEnabled: !s.gmail.scanEnabled },
                    }))
                  }
                  className="text-sky"
                >
                  {state.gmail.scanEnabled ? (
                    <ToggleRight size={28} />
                  ) : (
                    <ToggleLeft size={28} className="text-muted" />
                  )}
                </button>
              </div>

              {/* Label management */}
              <div className="border-t border-border pt-4 space-y-3">
                <p className="text-xs font-mono text-dim uppercase tracking-widest">
                  Gmail Labels to Monitor
                </p>
                <div className="flex flex-wrap gap-2">
                  {state.gmail.labels.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-sky/10 border border-sky/20 text-sky rounded-lg text-xs"
                    >
                      {label}
                      <button
                        onClick={() => removeLabel(label)}
                        className="hover:text-coral transition-colors text-sky/50"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add label…"
                    className="input-field flex-1 text-xs"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addLabel()}
                  />
                  <button onClick={addLabel} className="btn-ghost text-xs px-4">
                    Add
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 border-t border-border pt-4">
                <button
                  onClick={triggerGmailScan}
                  disabled={loading === 'gmail'}
                  className="btn-primary flex items-center gap-2 text-xs"
                >
                  {loading === 'gmail' ? (
                    <RefreshCw size={12} className="animate-spin" />
                  ) : (
                    <Mail size={12} />
                  )}
                  Scan Now
                </button>
                <button
                  onClick={connectGmail}
                  className="btn-ghost flex items-center gap-2 text-xs"
                >
                  <RefreshCw size={12} />
                  Reconnect
                </button>
              </div>
            </>
          ) : (
            <div className="py-4 space-y-4">
              <div className="flex gap-3">
                {[
                  { icon: Shield, text: 'Read-only Gmail access — never sends or deletes' },
                  { icon: Zap,    text: 'AI filters non-invoices automatically' },
                  { icon: Settings, text: 'Choose which labels or folders to monitor' },
                ].map(({ icon: Icon, text }, i) => (
                  <div key={i} className="flex-1 bg-carbon border border-border rounded-xl p-3 space-y-2">
                    <Icon size={14} className="text-sky" />
                    <p className="text-xs text-dim leading-snug">{text}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={connectGmail}
                disabled={loading === 'gmail'}
                className="w-full flex items-center justify-center gap-2 bg-sky/15 border border-sky/30 text-sky px-5 py-2.5 rounded-xl text-sm font-500 hover:bg-sky/25 transition-colors"
              >
                {loading === 'gmail' ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Mail size={14} />
                )}
                Connect Gmail
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Security note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="flex gap-3 p-4 bg-surface border border-border rounded-xl"
      >
        <Shield size={14} className="text-acid shrink-0 mt-0.5" />
        <p className="text-xs text-dim leading-relaxed">
          All OAuth tokens are stored encrypted in your database and never transmitted to
          third parties. Invoxa requests the minimum required scopes — read-only Gmail
          access and Xero bill/contact read-write only.
        </p>
      </motion.div>

      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={clsx(
            'fixed bottom-6 right-6 flex items-center gap-3 px-4 py-3 rounded-xl border text-sm shadow-xl z-50',
            toast.type === 'success'
              ? 'bg-carbon border-acid/25 text-acid'
              : 'bg-carbon border-coral/25 text-coral'
          )}
        >
          {toast.type === 'success' ? (
            <CheckCircle size={15} />
          ) : (
            <AlertCircle size={15} />
          )}
          {toast.msg}
        </motion.div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function ConnectionPill({ connected }: { connected: boolean }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-2xs font-mono uppercase tracking-wider border',
        connected
          ? 'bg-acid/10 text-acid border-acid/20'
          : 'bg-surface text-dim border-border'
      )}
    >
      <span
        className={clsx(
          'w-1.5 h-1.5 rounded-full',
          connected ? 'bg-acid animate-pulse' : 'bg-muted'
        )}
      />
      {connected ? 'Connected' : 'Not connected'}
    </span>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-carbon border border-border rounded-xl px-4 py-3">
      <p className="text-2xs font-mono text-dim uppercase tracking-widest mb-1">{label}</p>
      <p className="text-sm text-bright truncate">{value}</p>
    </div>
  );
}
