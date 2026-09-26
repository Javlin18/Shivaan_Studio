import React from 'react';
import { query } from '@/lib/db';
import Link from 'next/link';
import ProductActionTable from '@/components/command-node/ProductActionTable';

export default async function ProductsModule() {
  let products: any[] = [];
  let categories: any[] = [];

  try {
    products = await query(`
      SELECT p.id, p.sku, p.title, p.price, p.base_img, p.tags, p.category, p.is_archived,
             SUM(IFNULL(pv.stock, 0)) as total_stock, 
             COUNT(pv.id) as variant_count 
      FROM products p
      LEFT JOIN product_variants pv ON p.id = pv.product_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `) as any[];

    categories = await query(`SELECT * FROM categories ORDER BY id ASC`) as any[];
  } catch(e) {
    console.error("Products Database Engine Disconnected", e);
  }

  // Calculate some dummy metrics for the UI since this is a visual clone
  const activeProducts = products.filter(p => !p.is_archived).length;
  
  return (
    <div className="space-y-6">
      {/* Top Header Section */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Products</h1>
          <p className="text-sm font-display text-gray-500 mt-1">Manage inventory, pricing and availability across your store</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-display font-medium hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Export
          </button>
          <Link href="/command-node/products/new">
            <button className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-display font-medium hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-2">
              <span className="text-lg leading-none mb-0.5">+</span> Add product
            </button>
          </Link>
        </div>
      </div>



      <div className="pt-2">
         {/* Hydrated Client Action Table */}
         <ProductActionTable products={products} categories={categories} />
      </div>
    </div>
  )
}
