import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { ids, archive_state } = await req.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No assets designated for archiving." }, { status: 400 });
    }

    const marks = ids.map(() => '?').join(',');
    const boolState = archive_state === true ? 1 : 0;

    await query(
       `UPDATE products SET is_archived = ? WHERE id IN (${marks})`,
       [boolState, ...ids]
    );

    return NextResponse.json({ success: true, count: ids.length, is_archived: boolState });

  } catch (e) {
    console.error("Archive Mutation Error:", e);
    return NextResponse.json({ error: "Failed to run archive protocol." }, { status: 500 });
  }
}
