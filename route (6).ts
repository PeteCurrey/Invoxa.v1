/**
 * POST /api/upload
 * Accepts multipart form data with one or more invoice files.
 * Parses each with Claude AI and stores the result.
 */

import { NextRequest, NextResponse } from 'next/server';
import { parseInvoiceFromImage, parseInvoiceFromText } from '@/lib/parseInvoice';
import { createInvoice } from '@/lib/store';
import type { InvoiceSource } from '@/lib/types';

// Max 20MB per file
export const config = { api: { bodyParser: false } };

// Allowed MIME types
const ALLOWED_TYPES: Record<string, 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | 'pdf'> = {
  'image/jpeg':      'image/jpeg',
  'image/jpg':       'image/jpeg',
  'image/png':       'image/png',
  'image/webp':      'image/webp',
  'application/pdf': 'pdf',
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const source   = (formData.get('source') as InvoiceSource) ?? 'upload';
    const files    = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const results = await Promise.allSettled(
      files.map((file) => processFile(file, source))
    );

    const processed = results.map((r, i) => ({
      fileName: files[i].name,
      success:  r.status === 'fulfilled',
      invoice:  r.status === 'fulfilled' ? r.value : null,
      error:    r.status === 'rejected'  ? String(r.reason) : null,
    }));

    const successCount = processed.filter((p) => p.success).length;

    return NextResponse.json({
      processed,
      successCount,
      failCount: files.length - successCount,
    });
  } catch (err: any) {
    console.error('[Upload API]', err);
    return NextResponse.json(
      { error: 'Upload processing failed', detail: err.message },
      { status: 500 }
    );
  }
}

// ─── Process a single file ────────────────────────────────────────────────────

async function processFile(file: File, source: InvoiceSource) {
  const mimeType = ALLOWED_TYPES[file.type];
  if (!mimeType) {
    throw new Error(`Unsupported file type: ${file.type}`);
  }

  const bytes  = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  let parsed;

  if (mimeType === 'pdf') {
    // Extract text from PDF using pdf-parse
    try {
      const pdfParse = (await import('pdf-parse')).default;
      const data     = await pdfParse(buffer);

      if (data.text && data.text.trim().length > 100) {
        // Use text extraction (cheaper, faster)
        parsed = await parseInvoiceFromText(data.text);
      } else {
        // Scanned PDF — convert first page to image would need extra tooling
        // For now use text fallback
        parsed = await parseInvoiceFromText(data.text || 'Could not extract text from PDF');
      }
    } catch {
      throw new Error('Could not parse PDF file');
    }
  } else {
    // Image: send directly to Claude vision
    const base64 = buffer.toString('base64');
    parsed = await parseInvoiceFromImage(base64, mimeType);
  }

  if (!parsed.isInvoice) {
    throw new Error(
      parsed.rejectionReason ?? 'AI determined this is not a supplier invoice'
    );
  }

  // Store to invoice store
  const invoice = await createInvoice({
    source,
    fileName:          file.name,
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
  });

  return invoice;
}
