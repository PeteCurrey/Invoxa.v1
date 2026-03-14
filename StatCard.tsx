/**
 * POST /api/xero/sync
 * Body: { invoiceIds: string[] } — sync specific invoices
 * Body: { all: true }            — sync all approved invoices
 *
 * GET /api/xero/auth  — returns Xero OAuth URL
 * GET /api/xero/callback — handles OAuth redirect
 */

import { NextRequest, NextResponse } from 'next/server';
import { getInvoiceById, getInvoicesByStatus, updateInvoice } from '@/lib/store';
import { postInvoiceToXero } from '@/lib/xero';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Retrieve token from session/cookie (simplified — use iron-session in production)
    const tokenSet  = JSON.parse(process.env.XERO_TOKEN_CACHE ?? '{}');
    const tenantId  = process.env.XERO_TENANT_ID ?? '';

    if (!tokenSet || !tenantId) {
      return NextResponse.json(
        { error: 'Xero not connected. Please authenticate first.' },
        { status: 401 }
      );
    }

    // Resolve which invoices to sync
    let invoices;
    if (body.all) {
      invoices = await getInvoicesByStatus('approved');
    } else if (Array.isArray(body.invoiceIds)) {
      invoices = (
        await Promise.all(body.invoiceIds.map((id: string) => getInvoiceById(id)))
      ).filter(Boolean) as any[];
    } else {
      return NextResponse.json({ error: 'Provide invoiceIds or all:true' }, { status: 400 });
    }

    if (invoices.length === 0) {
      return NextResponse.json({ message: 'No invoices to sync', synced: 0 });
    }

    // Post each invoice to Xero
    const results = await Promise.allSettled(
      invoices.map(async (inv) => {
        // Mark as processing
        await updateInvoice(inv.id, { status: 'processing' });

        const result = await postInvoiceToXero(tokenSet, tenantId, inv);

        if (result.success) {
          await updateInvoice(inv.id, {
            status:        'posted_to_xero',
            xeroInvoiceId: result.xeroInvoiceId,
          });
          return { id: inv.id, success: true, xeroId: result.xeroInvoiceId };
        } else {
          await updateInvoice(inv.id, { status: 'error', notes: result.error });
          throw new Error(result.error);
        }
      })
    );

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed    = results.length - succeeded;

    return NextResponse.json({
      synced: succeeded,
      failed,
      results: results.map((r, i) => ({
        invoiceId: invoices[i].id,
        success:   r.status === 'fulfilled',
        error:     r.status === 'rejected' ? String((r as any).reason) : null,
      })),
    });
  } catch (err: any) {
    console.error('[Xero Sync]', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ─── Auth URL ─────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  if (action === 'auth-url') {
    const { getXeroAuthUrl } = await import('@/lib/xero');
    const url = await getXeroAuthUrl();
    return NextResponse.json({ url });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
