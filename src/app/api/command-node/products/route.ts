import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const { title, description, price_string, category, base_img_url, variants, tags, mediaUrls, colors } = await req.json();

    if (!title || !price_string || !category) {
       return NextResponse.json({ error: "Missing minimum asset definitions." }, { status: 400 });
    }

    // Generate secure ID and Slug
    const safeId = 'prod_' + crypto.randomBytes(6).toString('hex');
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + crypto.randomBytes(3).toString('hex');

    // Generate SKU: SHV-{CAT_ACRONYM}-{4_DIGITS}
    const catAcronym = category.substring(0, 3).toUpperCase();
    const sku = 'SHV-' + catAcronym + '-' + Math.floor(1000 + Math.random() * 9000);

    // Securely parse tags into JSON format
    let parsedTags = "[]";
    if (tags) {
       if (typeof tags === 'string') {
          parsedTags = JSON.stringify(tags.split(',').map((t: string) => t.trim()).filter(Boolean));
       } else if (Array.isArray(tags)) {
          parsedTags = JSON.stringify(tags);
       }
    }

    // 1. Insert Base Product
    await query(
      `INSERT INTO products (id, sku, slug, title, description, price, base_img, category, tags, colors) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [safeId, sku, slug, title, description || '', price_string, base_img_url || '', category, parsedTags, colors ? JSON.stringify(colors) : null]
    );

    // 2. Insert Variants if populated
    if (variants && Array.isArray(variants)) {
       for (const v of variants) {
          if (v.size && v.stock >= 0) {
             await query(`INSERT INTO product_variants (product_id, size, stock, associated_color) VALUES (?, ?, ?, NULL)`, [safeId, v.size, parseInt(v.stock)]);
          }
       }
    }
    
    if (colors && Array.isArray(colors)) {
       for (const color of colors) {
          if (color.variants && Array.isArray(color.variants)) {
             for (const v of color.variants) {
                if (v.size && v.stock >= 0) {
                   await query(`INSERT INTO product_variants (product_id, size, stock, associated_color) VALUES (?, ?, ?, ?)`, [safeId, v.size, parseInt(v.stock), color.name]);
                }
             }
          }
       }
    }

    // 3. Insert Extended Media Array
    if (mediaUrls && Array.isArray(mediaUrls)) {
       for (const url of mediaUrls) {
          if (url && typeof url === 'string') {
             await query(`INSERT INTO product_media (product_id, img_url, associated_color) VALUES (?, ?, NULL)`, [safeId, url.trim()]);
          }
       }
    }
    
    if (colors && Array.isArray(colors)) {
       for (const color of colors) {
          if (color.mediaUrls && Array.isArray(color.mediaUrls)) {
             for (const url of color.mediaUrls) {
                if (url && typeof url === 'string') {
                   await query(`INSERT INTO product_media (product_id, img_url, associated_color) VALUES (?, ?, ?)`, [safeId, url.trim(), color.name]);
                }
             }
          }
       }
    }

    return NextResponse.json({ success: true, id: safeId });

  } catch(e) {
    console.error("Failed to inject asset:", e);
    return NextResponse.json({ error: "Internal Database Exception" }, { status: 500 });
  }
}
