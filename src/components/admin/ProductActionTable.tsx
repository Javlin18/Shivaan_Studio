"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ProductActionTable({ products, categories }: { products: any[], categories: any[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  const toggleSelectAll = () => {
    if (selectedIds.size === products.length && products.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(products.map(p => p.id)));
    }
  };

  const toggleRow = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const deleteNodes = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm("Are you sure you want to permanently delete these assets? This cannot be undone.")) return;
    
    setIsDeleting(true);
    const toastId = toast.loading(`Destroying ${selectedIds.size} assets entirely...`);

    try {
      const res = await fetch('/api/admin/products/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds) })
      });

      if (!res.ok) throw new Error("Database refused command.");

      toast.success("Assets cleanly destroyed.", { id: toastId });
      setSelectedIds(new Set());
      router.refresh(); 
    } catch(e) {
      toast.error("Failed to delete nodes.", { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };

  const archiveNodes = async (archiveState: boolean) => {
    if (selectedIds.size === 0) return;
    
    setIsDeleting(true);
    const toastId = toast.loading(archiveState ? `Archiving ${selectedIds.size} assets...` : `Restoring ${selectedIds.size} assets...`);

    try {
      const res = await fetch('/api/admin/products/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds), archive_state: archiveState })
      });

      if (!res.ok) throw new Error("Database refused command.");

      toast.success(archiveState ? "Assets archived." : "Assets restored.", { id: toastId });
      setSelectedIds(new Set());
      router.refresh(); 
    } catch(e) {
      toast.error("Failed to archive nodes.", { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };

  // Category Filtering Logic dynamically bound to MySQL
  const validTabs = ["All Categories", ...categories.map(c => c.name), "Archived"];
  const [activeCategory, setActiveCategory] = useState("All Categories");

  const filteredProducts = products.filter(p => {
     if (activeCategory === "Archived") {
        return p.is_archived === 1 || p.is_archived === true;
     } else {
        if (p.is_archived === 1 || p.is_archived === true) return false;
        if (activeCategory === "All Categories") return true;
        return p.category && p.category.toLowerCase() === activeCategory.toLowerCase();
     }
  });

  return (
    <div className="space-y-6">
      
      {/* Visual Category Routing Tabs */}
      <div className="flex border-b border-line overflow-x-auto hide-scrollbar">
         {validTabs.map((cat: string) => (
            <button 
              key={cat} 
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-4 text-[10px] uppercase font-sans tracking-widest font-semibold whitespace-nowrap transition-colors ${activeCategory === cat ? 'border-b-2 border-ink text-ink bg-ink/5' : 'text-ink/50 hover:text-ink hover:bg-gray-50/50'}`}
            >
               {cat}
            </button>
         ))}
      </div>

      <div className="border border-line bg-canvas">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="p-5 text-xs font-sans font-semibold uppercase tracking-wider text-ink w-12">
                <input 
                  type="checkbox" 
                  checked={filteredProducts.length > 0 && selectedIds.size === filteredProducts.length}
                  onChange={toggleSelectAll}
                  className="appearance-none w-4 h-4 border border-ink/40 checked:bg-ink cursor-pointer" 
                />
              </th>
              <th className="p-5 text-xs font-sans font-semibold uppercase tracking-wider text-ink">Nomenclature</th>
              <th className="p-5 text-xs font-sans font-semibold uppercase tracking-wider text-ink">Entity Logic</th>
              <th className="p-5 text-xs font-sans font-semibold uppercase tracking-wider text-ink">Pricing Matrix</th>
              <th className="p-5 text-xs font-sans font-semibold uppercase tracking-wider text-ink">Inventory Status</th>
              <th className="p-5 text-xs font-sans font-semibold uppercase tracking-wider text-ink">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            
            {filteredProducts.length === 0 ? (
               <tr>
                 <td colSpan={6} className="p-10 text-center text-sm font-sans uppercase tracking-widest text-ink/50">
                    {activeCategory === "All Categories" ? 'No active product nodes. Initialize an asset to mutate database.' : `No assets located in ${activeCategory}.`}
                 </td>
               </tr>
            ) : (
                filteredProducts.map((prod) => {
                  let parsedTags: string[] = [];
                  try { parsedTags = JSON.parse(prod.tags || '[]'); } catch(e) {}
                  
                  return (
                    <tr key={prod.id} className={`transition-colors group cursor-pointer ${selectedIds.has(prod.id) ? 'bg-gray-100' : 'hover:bg-gray-50/50'}`}>
                      <td className="p-5">
                        <input 
                          type="checkbox" 
                          checked={selectedIds.has(prod.id)}
                          onChange={() => toggleRow(prod.id)}
                          className="appearance-none w-4 h-4 border border-ink/40 checked:bg-ink cursor-pointer" 
                        />
                      </td>
                      <td className="p-5 flex items-center gap-4">
                        {prod.base_img ? (
                          <div className="w-12 h-16 relative bg-gray-200 shrink-0 border border-line">
                             <Image src={prod.base_img} alt={prod.title} fill className="object-cover" unoptimized />
                          </div>
                        ) : (
                           <div className="w-12 h-16 bg-gray-100 shrink-0 border border-line flex items-center justify-center">
                              <span className="text-[9px] uppercase tracking-widest text-ink/40">IMG</span>
                           </div>
                        )}
                        <div>
                          <p className="text-[12px] font-sans font-semibold text-ink uppercase tracking-wide truncate max-w-[200px]">{prod.title}</p>
                          <p className="text-[10px] font-sans text-ink/60 tracking-[0.15em] mt-1 uppercase">{prod.category} • {prod.variant_count} VARIANTS</p>
                        </div>
                      </td>
                      <td className="p-5">
                          <p className="text-[10px] uppercase font-mono tracking-widest bg-ink/5 inline-block px-2 py-1 rounded text-ink/70">
                              {prod.sku || "UNASSIGNED"}
                          </p>
                          {parsedTags.length > 0 && (
                              <div className="flex gap-1 flex-wrap mt-2">
                                  {parsedTags.map((t, idx) => (
                                     <span key={idx} className="text-[8px] uppercase font-sans tracking-widest border border-line px-1.5 py-0.5 text-ink/50 bg-gray-100">#{t}</span>
                                  ))}
                              </div>
                          )}
                      </td>
                      <td className="p-5 text-[12px] font-sans font-medium text-ink tracking-wide">{prod.price}</td>
                      <td className="p-5">
                        <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.15em] text-ink flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 ${prod.total_stock <= 0 ? 'border-2 border-red-500' : 'bg-ink'}`}></span> 
                          {prod.total_stock} HELD
                        </span>
                      </td>
                      <td className="p-5">
                         <button onClick={() => router.push(`/products/${prod.id}`)} className="text-[10px] font-sans border border-ink/20 px-3 py-1.5 hover:border-ink uppercase tracking-[0.15em] font-medium text-ink transition-colors">
                           Edit Asset
                         </button>
                      </td>
                    </tr>
                  )
                })
            )}

          </tbody>
        </table>
        
        {/* Bulk Action Strip */}
        <div className="border-t border-ink/10 p-5 flex justify-between items-center bg-gray-50/50">
          <span className="text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-ink/60">{selectedIds.size} Assets Selected</span>
           <div className="flex gap-4">
              {activeCategory === "Archived" ? (
                 <button 
                   onClick={() => archiveNodes(false)}
                   className="text-[11px] font-sans font-semibold uppercase tracking-[0.15em] text-ink hover:text-ink/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border border-ink/20 px-4 py-2 hover:border-ink"
                   disabled={selectedIds.size === 0 || isDeleting}
                 >
                   {isDeleting ? 'EXECUTING...' : 'Restore Assets'}
                 </button>
              ) : (
                 <button 
                   onClick={() => archiveNodes(true)}
                   className="text-[11px] font-sans font-semibold uppercase tracking-[0.15em] text-ink hover:text-ink/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border border-ink/20 px-4 py-2 hover:border-ink"
                   disabled={selectedIds.size === 0 || isDeleting}
                 >
                   {isDeleting ? 'EXECUTING...' : 'Archive Assets'}
                 </button>
              )}
             
             <button 
               onClick={deleteNodes}
               className="text-[11px] font-sans font-semibold uppercase tracking-[0.15em] text-red-600 hover:text-red-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center px-2"
               disabled={selectedIds.size === 0 || isDeleting}
             >
               Delete Permanently
             </button>
          </div>
        </div>
      </div>
    </div>
  )
}
