import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { title, description, price_string, category, base_img_url, variants, tags, mediaUrls, is_archived, slug } = await req.json();

    if (!title || !price_string || !category) {
       return NextResponse.json({ error: "Missing minimum asset definitions." }, { status: 400 });
    }

    // Securely parse tags into JSON format
    let parsedTags = "[]";
    if (tags) {
       if (typeof tags === 'string') {
          parsedTags = JSON.stringify(tags.split(',').map((t: string) => t.trim()).filter(Boolean));
       } else if (Array.isArray(tags)) {
          parsedTags = JSON.stringify(tags);
       }
    }

    // 1. Update Base Product
    // Note: We conditionally update the slug if provided from the front-end to allow raw dynamic re-routing natively.
    await query(
      `UPDATE products 
       SET title = ?, description = ?, price = ?, base_img = ?, category = ?, tags = ?, is_archived = ?, slug = COALESCE(?, slug)
       WHERE id = ?`,
      [title, description || '', price_string, base_img_url || '', category, parsedTags, is_archived ? 1 : 0, slug || null, resolvedParams.id]
    );

    // 2. Destructive Variance Update (Wipes old sizing matrix and injects the new one)
    // This is the cleanest way to guarantee perfect synchronization without complex array diffing algorithms.
    if (variants && Array.isArray(variants)) {
       await query(`DELETE FROM product_variants WHERE product_id = ?`, [resolvedParams.id]);
       
       for (const v of variants) {
          if (v.size && v.stock >= 0) {
             await query(
                `INSERT INTO product_variants (product_id, size, stock) VALUES (?, ?, ?)`,
                [resolvedParams.id, v.size, parseInt(v.stock)]
             );
          }
       }
    }

    // 3. Sync Extended Gallery Media
    if (mediaUrls && Array.isArray(mediaUrls)) {
       await query(`DELETE FROM product_media WHERE product_id = ?`, [resolvedParams.id]);
       for (const url of mediaUrls) {
          if (url && typeof url === 'string') {
             await query(`INSERT INTO product_media (product_id, img_url) VALUES (?, ?)`, [resolvedParams.id, url.trim()]);
          }
       }
    }

    return NextResponse.json({ success: true, id: resolvedParams.id });

  } catch(e) {
    console.error("Failed to mutate asset:", e);
    return NextResponse.json({ error: "Internal Database Exception" }, { status: 500 });
  }
}
