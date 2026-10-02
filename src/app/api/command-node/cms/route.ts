import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET — load current config from DB
export async function GET() {
  try {
    const rows = await query(`SELECT payload FROM cms_blocks WHERE id = 'halden_homepage'`);
    if (rows.length > 0) {
      const payload = typeof rows[0].payload === 'string'
        ? JSON.parse(rows[0].payload)
        : rows[0].payload;
      return NextResponse.json(payload);
    }
    return NextResponse.json(null);
  } catch (error: any) {
    console.error('CMS GET Exception:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT — save config to DB, then revalidate homepage cache so changes show instantly
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const payloadString = JSON.stringify(body);

    await query(`
      INSERT INTO cms_blocks (id, type, title, payload, is_active, sort_order)
      VALUES ('halden_homepage', 'HALDEN', 'Homepage Layout', ?, true, 0)
      ON CONFLICT (id) DO UPDATE SET
        payload = EXCLUDED.payload,
        updated_at = CURRENT_TIMESTAMP
    `, [payloadString]);

    // ── KEY: bust the homepage Next.js cache so the very next visit shows fresh data ──
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Saved and homepage cache refreshed.',
      savedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('CMS PUT Exception:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
