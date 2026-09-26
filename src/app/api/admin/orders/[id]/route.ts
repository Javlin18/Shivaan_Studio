import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    
    // Strict authentication verification sequence
    if (!session || !session.user || session.user.email !== 'root@shivaan.in') {
      return NextResponse.json({ error: "Unauthorized access blocked." }, { status: 403 });
    }

    const { id } = await params;
    const { status } = await req.json();

    if (!status) {
       return NextResponse.json({ error: "Status payload missing." }, { status: 400 });
    }

    // Execute structural mutation
    await query(`UPDATE orders SET status = ? WHERE id = ?`, [status, id]);

    return NextResponse.json({ success: true, newStatus: status });
  } catch (e: any) {
    console.error("Ledger Mutation Engine Error:", e);
    return NextResponse.json({ error: "Architecture failure during status update." }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    
    // Strict authentication verification
    if (!session || !session.user || session.user.email !== 'root@shivaan.in') {
      return NextResponse.json({ error: "Unauthorized access blocked." }, { status: 403 });
    }

    const { id } = await params;

    // Delete cascading references natively (order_items handles this if configured, but let's manually sweep items just in case)
    await query(`DELETE FROM order_items WHERE order_id = ?`, [id]);
    await query(`DELETE FROM orders WHERE id = ?`, [id]);

    return NextResponse.json({ success: true, message: "Ledger destroyed." });
  } catch (e: any) {
    console.error("Ledger Destruction Engine Error:", e);
    return NextResponse.json({ error: "Architecture failure during strict deletion." }, { status: 500 });
  }
}
