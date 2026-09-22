import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');

    if (!q || q.trim() === '') {
      return NextResponse.json({ results: [] });
    }

    const wildcard = `%${q.trim()}%`;
    const results = await query(`
      SELECT * FROM products 
      WHERE title LIKE ? OR description LIKE ? OR category LIKE ? 
      ORDER BY created_at DESC 
      LIMIT 16
    `, [wildcard, wildcard, wildcard]);
    
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search Query Error:", error);
    return NextResponse.json({ error: "Failed to execute search algorithm." }, { status: 500 });
  }
}
