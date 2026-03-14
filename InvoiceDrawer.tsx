import { NextRequest, NextResponse } from 'next/server';
import { exchangeGmailCode } from '@/lib/gmail';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code  = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?gmail=error&reason=${error}`
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?gmail=error&reason=no_code`
    );
  }

  try {
    const { tokens, email } = await exchangeGmailCode(code);

    // In production: persist tokens in database or encrypted session cookie.
    const params = new URLSearchParams({
      gmail: 'connected',
      email: encodeURIComponent(email),
    });

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?${params.toString()}`
    );
  } catch (err: any) {
    console.error('[Gmail callback]', err);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/connect?gmail=error&reason=exchange_failed`
    );
  }
}
