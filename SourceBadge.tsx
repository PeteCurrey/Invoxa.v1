import { NextRequest, NextResponse } from 'next/server';
import { exchangeXeroCode } from '@/lib/xero';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code  = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?xero=error&reason=${error}`
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?xero=error&reason=no_code`
    );
  }

  try {
    const { tokenSet, tenantId, tenantName } = await exchangeXeroCode(code);

    // In production: persist tokenSet + tenantId in your database or encrypted session.
    // Here we return them as query params (demo only — NOT secure for production).
    const params = new URLSearchParams({
      xero:       'connected',
      tenantName: encodeURIComponent(tenantName),
      tenantId,
    });

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?${params.toString()}`
    );
  } catch (err: any) {
    console.error('[Xero callback]', err);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?xero=error&reason=exchange_failed`
    );
  }
}
