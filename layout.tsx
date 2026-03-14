/**
 * GET  /api/invoices        — list all, with optional ?fy=&status=&source=
 * GET  /api/invoices/stats  — dashboard stats
 * POST /api/invoices        — create manually
 * PUT  /api/invoices/[id]   — update (approve, add notes, etc.)
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAllInvoices, getDashboardStats, createInvoice } from '@/lib/store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fy     = searchParams.get('fy');
  const status = searchParams.get('status');
  const source = searchParams.get('source');

  let invoices = await getAllInvoices();

  if (fy)     invoices = invoices.filter((i) => i.financialYear === fy);
  if (status) invoices = invoices.filter((i) => i.status === status);
  if (source) invoices = invoices.filter((i) => i.source === source);

  const stats = await getDashboardStats();

  return NextResponse.json({ invoices, stats, count: invoices.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const invoice = await createInvoice({
      source:    body.source   ?? 'upload',
      fileName:  body.fileName ?? 'manual-entry',
      currency:  body.currency ?? 'GBP',
      status:    'pending_review',
      ...body,
    });
    return NextResponse.json(invoice, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
