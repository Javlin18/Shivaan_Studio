import React from 'react';
import { query } from '@/lib/db';
import CategoryManager from '@/components/command-node/CategoryManager';

export default async function CategoriesModule() {
  let categories: any[] = [];
  
  try {
    categories = await query(`SELECT * FROM categories ORDER BY id ASC`);
  } catch(e) {
    console.error("Failed to query global categories", e);
  }

  return (
    <div className="space-y-12 pb-24">
      {/* Editorial Header */}
      <div className="flex justify-between items-end border-b border-ink/10 pb-8">
        <div>
          <h1 className="text-2xl font-display uppercase tracking-widest text-ink font-medium">Global Collections</h1>
          <p className="text-sm font-display text-ink/70 mt-3 tracking-wide">Manage core routing matrices for the product catalog.</p>
        </div>
      </div>

      <CategoryManager initialCategories={categories} />
    </div>
  )
}
