import { NextResponse } from 'next/server';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (body?.website) return NextResponse.json({ ok: true }); // honeypot: bots fill this hidden field
  
  const email = String(body?.email ?? '').trim().toLowerCase();
  
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Enter a valid email' }, { status: 400 });
  }
  
  await client.mutation(api.user.addSubscriber, {
    email: email,
    source: String(body?.source ?? 'popup').slice(0, 40)
  });
  
  return NextResponse.json({ ok: true });
}
