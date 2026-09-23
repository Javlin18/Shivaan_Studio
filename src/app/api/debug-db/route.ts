import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.query('SHOW TABLES');
    return NextResponse.json({ 
      status: 'Connected strictly to Database!',
      tables_found: (rows as any[]).length,
      tables: rows,
      connection_type: process.env.DATABASE_URL ? 'Cloud URI' : 'Local Fallback'
    });
  } catch (error: any) {
    return NextResponse.json({ 
      status: 'CRASHED ON VERCEL HANDSHAKE',
      error_message: error.message,
      error_code: error.code,
      error_stack: error.stack
    }, { status: 500 });
  }
}
