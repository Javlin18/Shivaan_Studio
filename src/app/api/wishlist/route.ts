import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { productId } = await req.json();
    
    // Get user id from email
    const users: any = await query(`SELECT id FROM users WHERE email = ?`, [session.user.email]);
    if (users.length === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });
    const userId = users[0].id;

    // Insert idempotently
    await query(`INSERT INTO wishlists (user_id, product_id) VALUES (?, ?) ON CONFLICT (user_id, product_id) DO NOTHING`, [userId, productId]);
    return NextResponse.json({ success: true, message: "Added to Vault" });
  } catch(e) {
    console.error("Wishlist POST Error:", e);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    
    const users: any = await query(`SELECT id FROM users WHERE email = ?`, [session.user.email]);
    if (users.length === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });
    
    await query(`DELETE FROM wishlists WHERE user_id = ? AND product_id = ?`, [users[0].id, productId]);
    return NextResponse.json({ success: true, message: "Removed from Vault" });
  } catch(e) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
