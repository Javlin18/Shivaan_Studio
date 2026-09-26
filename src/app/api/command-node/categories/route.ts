import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const categories = await query('SELECT * FROM categories ORDER BY sort_order ASC');
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return NextResponse.json({ error: 'Database exception' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    
    await query('INSERT INTO categories (name, slug) VALUES (?, ?)', [name, slug]);
    return NextResponse.json({ success: true, name, slug });
  } catch (error: any) {
    console.error('Failed to create category:', error);
    if (error.code === 'ER_DUP_ENTRY') {
       return NextResponse.json({ error: 'Category already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Database exception' }, { status: 500 });
  }
}
