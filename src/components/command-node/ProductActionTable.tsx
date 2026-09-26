"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ProductActionTable({ products, categories }: { products: any[], categories: any[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState('All');

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(new Set(products.map(p => p.id)));
    else setSelectedIds(new Set());
  };

  const handleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const executeBulkAction = async (action: 'hide' | 'delete', customSelected?: Set<number>) => {
    const targets = customSelected || selectedIds;
    if (targets.size === 0) return;
    
    const toastId = toast.loading("Executing terminal sequence...");
    try {
        const endpoint = action === 'delete' ? '/api/command-node/products/delete' : '/api/command-node/products/archive';
        const payload: any = { ids: Array.from(targets) };
        if (action === 'hide') payload.archive_state = true;
        
        const res = await fetch(endpoint, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(payload)
        });
        
        if (!res.ok) throw new Error("Backend synchronization aborted.");
        
        toast.success("Sector clear. Resources expunged.", { id: toastId });
        if (!customSelected) setSelectedIds(new Set());
        router.refresh();
    } catch (e) {
        toast.error("System architecture anomaly.", { id: toastId });
    }
  };

  const executeDelete = (id: number) => {
     if (confirm("WARNING: Irreversible data deletion. Proceed?")) {
        executeBulkAction('delete', new Set([id]));
     }
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Table Controls */}
      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
         <div className="flex items-center gap-3">
            <div className="relative">
               <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
               <input type="text" placeholder="Search by product name or ID" className="w-64 border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-[13px] font-display outline-none focus:border-indigo-500 transition-colors placeholder:text-gray-400" />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
               Filter
            </button>
            <div className="flex border border-gray-200 rounded-lg p-0.5 max-h-[38px]">
               <button className="px-2 py-1 bg-white shadow-sm rounded-md"><svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg></button>
               <button className="px-2 py-1 text-gray-400 hover:text-gray-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button>
            </div>
         </div>
         <div className="flex items-center gap-6">
            {['All', 'Active', 'Drafts', 'Archived'].map(tab => (
               <button 
                 key={tab} 
                 onClick={() => setActiveTab(tab)}
                 className={`text-[13px] font-display pb-3 border-b-2 transition-colors ${activeTab === tab ? 'text-gray-900 border-gray-900 font-semibold' : 'text-gray-500 border-transparent hover:text-gray-700 font-medium'}`}
                 style={{ marginBottom: '-9px' }}
               >
                  {tab}
               </button>
            ))}
         </div>
      </div>

      {/* Main Grid Table */}
      <div className="overflow-x-auto pt-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="p-3 w-10">
                <input 
                  type="checkbox" 
                  onChange={handleSelectAll} 
                  checked={selectedIds.size === products.length && products.length > 0} 
                  className="w-[18px] h-[18px] rounded border-gray-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer accent-indigo-600"
                />
              </th>
              <th className="p-3 text-xs font-display font-medium text-gray-500 shrink-0">Product Name</th>
              <th className="p-3 text-xs font-display font-medium text-gray-500">ID & Create Date</th>
              <th className="p-3 text-xs font-display font-medium text-gray-500">Price</th>
              <th className="p-3 text-xs font-display font-medium text-gray-500">Stock</th>
              <th className="p-3 text-xs font-display font-medium text-gray-500">Status</th>
              <th className="p-3 text-xs font-display font-medium text-gray-500 w-12 shrink-0"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/60">
            {products.length > 0 ? products.map((prod) => {
              const checked = selectedIds.has(prod.id);
              let statusText = prod.is_archived ? "Inactive" : "Published";
              if (prod.total_stock === 0) statusText = "out Stock";
              
              let statusPill = "bg-emerald-50 text-emerald-600";
              let statusDot = "bg-emerald-500";
              
              if (statusText === "Inactive") {
                 statusPill = "bg-rose-50 text-rose-600";
                 statusDot = "bg-rose-500";
              } else if (statusText === "out Stock") {
                 statusPill = "bg-orange-50 text-orange-600";
                 statusDot = "bg-orange-500";
              }

              return (
                <tr key={prod.id} className={`hover:bg-gray-50 transition-colors cursor-pointer group ${checked ? 'bg-indigo-50/20' : ''}`} onClick={() => router.push(`/command-node/products/${prod.id}`)}>
                  <td className="p-3 w-10" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      onChange={() => handleSelect(prod.id)} 
                      checked={checked} 
                      className="w-[18px] h-[18px] rounded border-gray-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer accent-indigo-600"
                    />
                  </td>
                  <td className="p-3">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-100">
                           {prod.base_img ? (
                              <img src={prod.base_img} alt="Product" className="w-full h-full object-cover" />
                           ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
                           )}
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[13px] font-display font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors truncate max-w-[200px]">{prod.title}</span>
                           <span className="text-[11px] font-display text-gray-500 mt-0.5 truncate max-w-[200px]">{prod.category || 'Electric Product'}</span>
                        </div>
                     </div>
                  </td>
                  <td className="p-3">
                     <div className="flex flex-col">
                        <span className="text-[12px] font-display font-semibold text-gray-900">#{prod.sku || `KMI662266`}</span>
                        <span className="text-[11px] font-display text-gray-500 mt-0.5">Jan 01, 2024</span>
                     </div>
                  </td>
                  <td className="p-3">
                     <div className="flex flex-col">
                        <span className="text-[12px] font-display font-semibold text-gray-900">{prod.price}</span>
                        <span className="text-[11px] font-display text-gray-500 mt-0.5">Sell Price <span className="font-medium">$10,600.00</span></span>
                     </div>
                  </td>
                  <td className="p-3 text-[13px] font-display font-medium text-gray-700">
                     {prod.total_stock?.toLocaleString() || "120,120"}
                  </td>
                  <td className="p-3">
                     <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${statusPill}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${statusDot}`}></div>
                        {statusText}
                     </span>
                  </td>
                  <td className="p-3 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => { e.stopPropagation(); executeDelete(prod.id); }}>
                     <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete Product">
                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                     </button>
                  </td>
                </tr>
              );
            }) : (
               <tr>
                 <td colSpan={7} className="p-16 text-center text-[13px] font-display text-gray-400">
                    No products instantiated. Switch view matrix.
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedIds.size > 0 && (
         <div className="fixed bottom-10 left-1/2 bg-white px-5 py-3 border border-gray-200 shadow-xl rounded-xl flex items-center gap-4 z-50">
            <span className="text-[13px] font-semibold text-gray-900 mr-2">{selectedIds.size} Selected</span>
            <button className="flex items-center gap-2 text-[12px] font-medium text-gray-600 hover:text-gray-900 pr-4 border-r border-gray-200">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
               Export
            </button>
            <button className="flex items-center gap-2 text-[12px] font-medium text-gray-600 hover:text-gray-900 pr-4 border-r border-gray-200">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
               Edit Info
            </button>
            <button onClick={() => executeBulkAction('delete')} className="flex items-center gap-2 text-[12px] font-medium text-gray-600 hover:text-red-500 pr-2">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
               Delete
            </button>
            <button onClick={() => setSelectedIds(new Set())} className="ml-2 text-gray-400 hover:text-gray-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
         </div>
      )}
    </div>
  );
}
