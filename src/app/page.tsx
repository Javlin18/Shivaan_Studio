import React from 'react';
import { query } from '@/lib/db';
import HaldenHomeView from './HaldenHomeView';
import DiscountPopup from '@/components/DiscountPopup';

// force-dynamic: always read fresh config from DB on every request.
// Without this, Next.js may cache a prerendered version and skip DB reads
// until the in-memory cache is busted by revalidatePath('/') in the CMS API.
export const dynamic = 'force-dynamic';

export default async function Home() {
  let config: any = null;
  let products: any[] = [];

  // Load CMS layout config from Postgres
  try {
    const rows = await query(
      `SELECT payload FROM cms_blocks WHERE id = 'halden_homepage' AND is_active = TRUE`
    );
    if (rows.length > 0) {
      config = typeof rows[0].payload === 'string'
        ? JSON.parse(rows[0].payload)
        : rows[0].payload;
    }
  } catch (err) {
    console.error('[Homepage] Failed to load CMS config:', err);
  }

  // Load live product catalog from Postgres
  try {
    products = await query(
      `SELECT id, title, price, base_img, slug
       FROM products
       WHERE is_archived = FALSE OR is_archived IS NULL
       ORDER BY created_at DESC`
    );
  } catch (err) {
    console.error('[Homepage] Failed to load product catalog:', err);
  }

  // Fallback config when DB row doesn't exist yet
  if (!config) {
    config = {
      settings: { whatsapp: '910000000000', handle: '@shivaan.studio', announce: '' },
      hero: [{ title: 'Linen\nBeyond\nSummers', sub: 'Effortless. Refined. Timeless.', btn: 'Shop now', link: '#new', image: '', on: true }],
      occasions: [],
      banner: null,
      products: [],
      tabs: [],
      sliders: [],
      reviews: [],
      instagram: [],
      socials: [],
    };
  }

  return (
    <>
      <HaldenHomeView config={config} products={products} />
      <DiscountPopup />
    </>
  );
}
