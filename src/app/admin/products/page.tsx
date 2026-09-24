import React from 'react';
import { query } from '@/lib/db';
import Link from 'next/link';
import ProductActionTable from '@/components/admin/ProductActionTable';

export default async function ProductsModule() {
  let products: any[] = [];
  let categories: any[] = [];

  try {
    // 1. Join variants natively to sum out global stock limits and variant counts
    products = await query(`
      SELECT p.id, p.sku, p.title, p.price, p.base_img, p.tags, p.category,
             SUM(IFNULL(pv.stock, 0)) as total_stock, 
             COUNT(pv.id) as variant_count 
      FROM products p
      LEFT JOIN product_variants pv ON p.id = pv.product_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);

    // 2. Extrapolate Base Native Categories
    categories = await query(`SELECT * FROM categories ORDER BY id ASC`);

  } catch(e) {
    console.error("Products Database Engine Disconnected", e);
  }

  return (
    <div className="space-y-12">
      {/* Editorial Header */}
      <div className="flex justify-between items-end border-b border-ink/10 pb-8">
        <div>
          <h1 className="text-2xl font-display uppercase tracking-widest text-ink font-medium">Catalog Master</h1>
          <p className="text-sm font-sans text-ink/70 mt-3 tracking-wide">Variant matrices, global stock levels, and asset routing.</p>
        </div>
        <Link href="/products/new">
          <button className="px-6 py-3 bg-ink text-canvas text-[11px] font-display uppercase tracking-widest font-semibold hover:bg-ink/80 transition-colors">
            Initialize Asset
          </button>
        </Link>
      </div>

      {/* Stark Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <select className="px-4 py-3 text-xs font-sans font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none appearance-none cursor-pointer focus:border-ink transition-colors">
          <option>All Assets</option>
          <option>Bespoke Collections</option>
          <option>Tuxedo Array</option>
        </select>
        
        <select className="px-4 py-3 text-xs font-sans font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none appearance-none cursor-pointer focus:border-ink transition-colors">
          <option>Status: Live</option>
          <option>Draft Mode</option>
          <option>Archived</option>
        </select>

        <div className="flex-1"></div>
        
        <input 
          type="text" 
          placeholder="SEARCH ASSET OR SKU..." 
          className="px-6 py-3 w-80 text-xs font-sans font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none placeholder:text-ink/40 focus:border-ink transition-colors"
        />
      </div>

      {/* Hydrated Client Action Table */}
      <ProductActionTable products={products} categories={categories} />
    </div>
  )
}
