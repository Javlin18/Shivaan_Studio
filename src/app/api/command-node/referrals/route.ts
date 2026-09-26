import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const referrals = await query(`SELECT id, referrer_email, referred_email, status, DATE_FORMAT(created_at, '%Y-%m-%d') as created_at FROM referrals ORDER BY created_at DESC`);
    return NextResponse.json(referrals);
  } catch(e) {
    return NextResponse.json({ error: "Failed to fetch referrals" }, { status: 500 });
  }
}
