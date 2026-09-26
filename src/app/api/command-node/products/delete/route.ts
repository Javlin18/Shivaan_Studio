import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { ids } = await req.json();

    if (!Array.isArray(ids) || ids.length === 0) {
       return NextResponse.json({ error: "Missing Target Array" }, { status: 400 });
    }

    // Protect against basic SQL injection on IN clause
    const placeholders = ids.map(() => '?').join(',');
    
    // Deleting from `products` cascades automatically to `product_variants` and `product_media` 
    // because of the ON DELETE CASCADE constraint in MySQL schema.
    await query(`DELETE FROM products WHERE id IN (${placeholders})`, ids);

    return NextResponse.json({ success: true, deletedCount: ids.length });

  } catch(e) {
    console.error("Mass Deletion Exception:", e);
    return NextResponse.json({ error: "Storage Engine Failure" }, { status: 500 });
  }
}
