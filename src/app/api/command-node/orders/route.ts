import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await query(`
      SELECT o.id, o.total_amount, o.status, TO_CHAR(o.created_at, 'YYYY-MM-DD"T"HH24:MI:SS.000"Z"') as created_at, u.name, u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.status != 'Pending Payment'
      ORDER BY o.created_at DESC
    `);
    
    return NextResponse.json(orders);
  } catch(e) {
    console.error("Orders Fetch Error", e);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
