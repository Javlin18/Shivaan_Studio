import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { ids } = await req.json();

    if (!Array.isArray(ids) || ids.length === 0) {
       return NextResponse.json({ error: "Missing Export Targets" }, { status: 400 });
    }

    const placeholders = ids.map(() => '?').join(',');
    
    // Pull full ledger details
    const ledgers = await query(`
      SELECT o.id, o.total_amount, o.status, o.created_at, u.name as client_name, u.email as client_email 
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.id IN (${placeholders})
      ORDER BY o.created_at DESC
    `, ids);

    // Formulate RFC 4180 Standard CSV String
    const headers = ["DOCKET_ID", "TIMESTAMP", "CLIENT_ENTITY", "CLIENT_EMAIL", "VALUATION_INR", "STATUS"];
    const rows = ledgers.map(l => [
       l.id,
       new Date(l.created_at).toISOString(),
       `"${(l.client_name || 'Guest Entity').replace(/"/g, '""')}"`,
       l.client_email || 'N/A',
       l.total_amount,
       l.status
    ]);

    const csvData = [headers, ...rows].map(row => row.join(',')).join('\\n');

    return new NextResponse(csvData, {
       status: 200,
       headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="shivaan_ledger_${Date.now()}.csv"`
       }
    });

  } catch(e) {
    console.error("Export System Failure:", e);
    return NextResponse.json({ error: "Storage Engine Failure" }, { status: 500 });
  }
}
