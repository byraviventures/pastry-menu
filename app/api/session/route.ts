// app/api/session/route.ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { phone } = await req.json();

  // Basic sanity
  if (!phone || typeof phone !== 'string') {
    return NextResponse.json({ ok: false, error: 'Bad phone' }, { status: 400 });
  }

  const res = NextResponse.json({ ok: true });

  // Set cookie for 7 days
  res.cookies.set('userPhone', phone, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: false,   // we want to read it client-side sometimes; ok for demo
    sameSite: 'lax',
  });

  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('userPhone', '', { path: '/', maxAge: 0, sameSite: 'lax' });
  return res;
}
