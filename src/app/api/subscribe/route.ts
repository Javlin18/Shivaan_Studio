import { NextResponse } from 'next/server';
import pool from '@/lib/db'; // same pg Pool used in the sliders kit

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (body?.website) return NextResponse.json({ ok: true }); // honeypot: bots fill this hidden field
  const email = String(body?.email ?? '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Enter a valid email' }, { status: 400 });
  }
  await pool.query(
    'INSERT INTO subscribers (email, source) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
    [email, String(body?.source ?? 'popup').slice(0, 40)]
  );
  return NextResponse.json({ ok: true });
}
