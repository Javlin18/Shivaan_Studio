import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !(session.user as any).id) {
       return NextResponse.json({ cartItems: [] }); // Soft reject guests gracefully without fatal crashes
    }

    const userId = (session.user as any).id;
    
    const items: any = await query(`
      SELECT 
        c.product_id as id,
        p.slug,
        p.title,
        p.price,
        p.base_img as "imgSrc",
        c.size,
        c.quantity
      FROM cart_items c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `, [userId]);

    return NextResponse.json({ cartItems: items });
  } catch(e) {
    console.error("Cart Network Mapping Error:", e);
    return NextResponse.json({ error: "Failed to locate dynamic cart parameters." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !(session.user as any).id) {
       return NextResponse.json({ error: "Unauthorized Client Identity" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const item = await req.json();
    const { id, size, quantity, mode, color } = item; // id here is product_id

    // Execution strictly mapped to unique user, product and size parameters
    const existing: any = await query(`SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ?`, [userId, id, size]);

    if (existing.length > 0) {
       const currentTotal = parseInt(existing[0].quantity) || 0;
       let newQuantity = currentTotal + (quantity || 1);
       if (mode === 'absolute') {
          newQuantity = quantity;
       }

       await query(
         `UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ? AND size = ? AND COALESCE(associated_color, '') = COALESCE(?, '')`,
         [newQuantity, userId, item.id, item.size, item.color || '']
       );
    } else {
       const initialQ = mode === 'absolute' ? quantity : (quantity || 1);
       await query(
         `INSERT INTO cart_items (user_id, product_id, size, quantity, associated_color) VALUES (?, ?, ?, ?, ?)`,
         [userId, item.id, item.size, initialQ, item.color || null]
       );
    }

    return NextResponse.json({ success: true });
  } catch(e) {
    console.error("Cart DB Write Error:", e);
    return NextResponse.json({ error: "Sync Network Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !(session.user as any).id) {
       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const url = new URL(req.url);
    const productId = url.searchParams.get('id');
    const size = url.searchParams.get('size'); // if provided. If not, delete all sizes for that product ID.

    if (size) {
       await query(`DELETE FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ?`, [userId, productId, size]);
    } else {
       await query(`DELETE FROM cart_items WHERE user_id = ? AND product_id = ?`, [userId, productId]);
    }

    return NextResponse.json({ success: true });
  } catch(e) {
    console.error("Cart DB Purge Error:", e);
    return NextResponse.json({ error: "Sync Network Error" }, { status: 500 });
  }
}
