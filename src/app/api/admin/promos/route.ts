import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const promos = await query(`SELECT id, code, discount_percentage, is_active, DATE_FORMAT(created_at, '%Y-%m-%d') as created_at FROM promo_codes ORDER BY created_at DESC`);
    return NextResponse.json(promos);
  } catch(e) {
    return NextResponse.json({ error: "Failed to fetch promos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { code, discount } = body;

    // Insert new Promo securely
    await query(`INSERT INTO promo_codes (code, discount_percentage) VALUES (?, ?)`, [code.toUpperCase(), discount]);
    
    return NextResponse.json({ success: true });
  } catch(e: any) {
    if (e.code === 'ER_DUP_ENTRY') return NextResponse.json({ error: "Promo Code already exists!" }, { status: 400 });
    return NextResponse.json({ error: "Failed to create promo" }, { status: 500 });
  }
}
