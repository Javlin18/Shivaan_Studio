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
          <Link href="/products/new">
            <button className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-display font-medium hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-2">
              <span className="text-lg leading-none mb-0.5">+</span> Add product
            </button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-4 gap-4">
        {/* TOTAL PRODUCTS */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.04)]">
           <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                 Total Products
              </div>
              <button className="text-gray-400 hover:text-gray-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button>
           </div>
           <p className="text-3xl font-bold text-gray-900 mb-3">{products.length.toLocaleString()}</p>
           <div className="flex justify-between items-center text-xs font-display">
              <span className="text-emerald-500 font-medium bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="text-[10px]">↑</span>+4.2%</span>
              <span className="text-gray-400">Last 7 days</span>
           </div>
        </div>

        {/* TOTAL REVENUE */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.04)]">
           <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 Total Revenue
              </div>
              <button className="text-gray-400 hover:text-gray-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button>
           </div>
           <p className="text-3xl font-bold text-gray-900 mb-3">$84,320</p>
           <div className="flex justify-between items-center text-xs font-display">
              <span className="text-emerald-500 font-medium bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="text-[10px]">↑</span>+12.5%</span>
              <span className="text-gray-400">Last 7 days</span>
           </div>
        </div>

        {/* TOTAL ORDERS */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.04)]">
           <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                 Total Orders
              </div>
              <button className="text-gray-400 hover:text-gray-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button>
           </div>
           <p className="text-3xl font-bold text-gray-900 mb-3">142</p>
           <div className="flex justify-between items-center text-xs font-display">
              <span className="text-rose-500 font-medium bg-rose-50 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="text-[10px]">↓</span>-1.4%</span>
              <span className="text-gray-400">Last 7 days</span>
           </div>
        </div>
        
        {/* CUSTOMERS */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.04)]">
           <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                 Customers
              </div>
              <button className="text-gray-400 hover:text-gray-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button>
           </div>
           <p className="text-3xl font-bold text-gray-900 mb-3">3,240</p>
           <div className="flex justify-between items-center text-xs font-display">
              <span className="text-emerald-500 font-medium bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="text-[10px]">↑</span>+2.1%</span>
              <span className="text-gray-400">Last 7 days</span>
           </div>
        </div>
      </div>

      <div className="pt-2">
         {/* Hydrated Client Action Table */}
         <ProductActionTable products={products} categories={categories} />
      </div>
    </div>
  )
}
