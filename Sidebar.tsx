/**
 * POST /api/gmail        — trigger inbox scan
 * GET  /api/gmail?action=auth-url — get OAuth URL
 */

import { NextRequest, NextResponse } from 'next/server';
import { getGmailAuthUrl, scanGmailForInvoices, downloadGmailAttachment } from '@/lib/gmail';
import { parseInvoiceFromImage, parseInvoiceFromText } from '@/lib/parseInvoice';
import { createInvoice } from '@/lib/store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  if (action === 'auth-url') {
    const url = getGmailAuthUrl();
    return NextResponse.json({ url });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const labels = body.labels ?? ['INBOX'];

    // Retrieve Gmail tokens from session (use iron-session in production)
    const tokens = JSON.parse(process.env.GMAIL_TOKEN_CACHE ?? '{}');

    if (!tokens.access_token) {
      return NextResponse.json(
        { error: 'Gmail not connected. Please authenticate first.' },
        { status: 401 }
      );
    }

    // Scan for attachments
    const attachments = await scanGmailForInvoices(tokens, labels, 50);

    if (attachments.length === 0) {
      return NextResponse.json({ found: 0, processed: 0, invoices: [] });
    }

    // Process each attachment — classify and parse
    const results = await Promise.allSettled(
      attachments.map(async (att) => {
        // Download the file
        const buffer   = await downloadGmailAttachment(tokens, att.messageId, att.attachmentId);
        const base64   = buffer.toString('base64');
        const isPDF    = att.mimeType === 'application/pdf';
        const mimeType = att.mimeType as 'image/jpeg' | 'image/png' | 'image/webp';

        let parsed;
        if (isPDF) {
          try {
            const pdfParse = (await import('pdf-parse')).default;
            const data     = await pdfParse(buffer);
            parsed         = await parseInvoiceFromText(data.text);
          } catch {
            return null; // Skip unreadable PDFs
          }
        } else {
          parsed = await parseInvoiceFromImage(base64, mimeType);
        }

        if (!parsed.isInvoice || parsed.confidenceScore < 0.6) {
          return null; // Skip non-invoices
        }

        // Store invoice
        const invoice = await createInvoice({
          source:            'gmail',
          fileName:          att.filename,
          supplierName:      parsed.supplierName,
          supplierVatNumber: parsed.supplierVatNumber,
          invoiceNumber:     parsed.invoiceNumber,
          invoiceDate:       parsed.invoiceDate,
          dueDate:           parsed.dueDate,
          currency:          parsed.currency,
          subtotal:          parsed.subtotal,
          vatAmount:         parsed.vatAmount,
          totalAmount:       parsed.totalAmount,
          lineItems:         parsed.lineItems,
          status:            'pending_review',
          confidenceScore:   parsed.confidenceScore,
          notes:             `Auto-detected from: ${att.subject} (${att.from})`,
        });

        return invoice;
      })
    );

    const invoices = results
      .filter((r) => r.status === 'fulfilled' && r.value !== null)
      .map((r: any) => r.value);

    return NextResponse.json({
      found:     attachments.length,
      processed: invoices.length,
      skipped:   attachments.length - invoices.length,
      invoices,
    });
  } catch (err: any) {
    console.error('[Gmail Scan]', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
