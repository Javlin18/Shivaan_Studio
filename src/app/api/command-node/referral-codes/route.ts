import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized Command Node Access" }, { status: 401 });

    const { code, owner_id } = await req.json();

    if (!code || typeof code !== 'string') {
       return NextResponse.json({ error: "Invalid Referral Code Structure" }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    
    // Check for collisions
    const existing: any = await query(`SELECT code FROM referral_codes WHERE code = ?`, [cleanCode]);
    if (existing.length > 0) {
       return NextResponse.json({ error: "Code Generation Conflict: Already Active" }, { status: 409 });
    }

    await query(`INSERT INTO referral_codes (code, owner_id, usage_count) VALUES (?, ?, 0)`, [cleanCode, owner_id || 'System Root']);

    return NextResponse.json({ success: true, message: "Referral Engine Spawned Successfully." });
  } catch(e) {
    console.error("Referral Generation Fatal:", e);
    return NextResponse.json({ error: "Architecture failed to bind referral matrix." }, { status: 500 });
  }
}
