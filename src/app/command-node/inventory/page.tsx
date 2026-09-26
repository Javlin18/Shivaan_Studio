import React from 'react';
import { query } from '@/lib/db';

export default async function InventoryModule() {
  let variants: any[] = [];
  
  try {
    variants = await query(`
      SELECT 
        pv.id, pv.product_id, pv.size, pv.stock, 
        p.title as parent_title, p.category as parent_category, p.sku as parent_sku
      FROM product_variants pv
      JOIN products p ON pv.product_id = p.id
      ORDER BY pv.stock ASC
    `);
  } catch(e) {
    console.error("Failed to query variance engine", e);
  }

  return (
    <div className="space-y-12">
      {/* Editorial Header */}
      <div className="flex justify-between items-end border-b border-ink/10 pb-8">
        <div>
          <h1 className="text-2xl font-display uppercase tracking-widest text-ink font-medium">Variance Tracking</h1>
          <p className="text-sm font-display text-ink/70 mt-3 tracking-wide">Micro-level SKU isolation, physical stock balancing, and dimension matrices.</p>
        </div>
        <button className="px-6 py-3 bg-ink text-canvas text-[11px] font-display uppercase tracking-widest font-semibold hover:bg-ink/80 transition-colors">
          Commit Adjustments
        </button>
      </div>

      {/* Stark Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <select className="px-4 py-3 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none appearance-none cursor-pointer focus:border-ink transition-colors">
          <option>Critical Stock Levels (≤ 2)</option>
          <option>Healthy Stock</option>
          <option>Out of Stock</option>
        </select>

        <div className="flex-1"></div>
        
        <input 
          type="text" 
          placeholder="SEARCH PARENT DEFINITION OR SIZE..." 
          className="px-6 py-3 w-80 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none placeholder:text-ink/40 focus:border-ink transition-colors"
        />
      </div>

      {/* Monochromatic Ledger Table */}
      <div className="border border-line bg-canvas">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Entity Definition</th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Category Routing</th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Sizing Matrix</th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Live Allocation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            
            {variants.length === 0 ? (
               <tr>
                 <td colSpan={4} className="p-10 text-center text-sm font-display uppercase tracking-widest text-ink/50">
                    No physical variants tracked. Initialize an asset to mutate database.
                 </td>
               </tr>
            ) : (
              variants.map((v) => {
                const isCritical = v.stock <= 2;

                return (
                  <tr key={v.id} className="hover:bg-[#fafafa] transition-colors group cursor-pointer">
                    <td className="p-5">
                       <p className="text-[12px] font-display text-ink tracking-wide font-semibold uppercase">{v.parent_title}</p>
                       <p className="text-[10px] font-mono text-ink/50 uppercase tracking-widest mt-1">ID: {v.parent_sku || 'UNASSIGNED'}</p>
                    </td>
                    <td className="p-5 text-[11px] font-display text-ink/60 uppercase tracking-widest">
                       {v.parent_category}
                    </td>
                    <td className="p-5 text-[11px] font-display text-ink tracking-wide uppercase font-medium">
                       {v.size}
                    </td>
                    <td className="p-5">
                       <div className="flex items-center gap-3">
                          <span className={`w-1.5 h-1.5 ${isCritical ? 'bg-red-500 animate-pulse' : 'bg-ink'}`}></span>
                          <input 
                             type="number" 
                             defaultValue={v.stock}
                             className={`w-16 bg-transparent border-b ${isCritical ? 'border-red-500 text-red-600' : 'border-ink/80 text-ink'} text-sm font-mono focus:outline-none focus:border-ink py-1`}
                          />
                       </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        
        {/* Bulk Action Strip */}
        <div className="border-t border-line p-5 flex justify-between items-center bg-gray-50/50">
          <span className="text-[11px] font-display font-medium uppercase tracking-widest text-ink/60">Values are autosaved sequentially.</span>
        </div>
      </div>
    </div>
  )
}
