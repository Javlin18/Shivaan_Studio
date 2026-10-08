"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function ProductActionTable({ products, categories }: { products: any[], categories: any[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState('All');
  
  const destroyProduct = useMutation(api.admin.destroyProductAdmin);
  const archiveProduct = useMutation(api.admin.archiveProductAdmin);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(new Set(products.map(p => p.id)));
    else setSelectedIds(new Set());
  };

  const handleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const executeBulkAction = async (action: 'hide' | 'delete', customSelected?: Set<string>) => {
    const targets = customSelected || selectedIds;
    if (targets.size === 0) return;
    
    const toastId = toast.loading("Executing terminal sequence...");
    try {
        const idArray = Array.from(targets);
        if (action === 'delete') {
            for (const id of idArray) {
               await destroyProduct({ id });
            }
        } else {
            for (const id of idArray) {
               await archiveProduct({ id, is_archived: true });
            }
        }
        
        toast.success("Sector clear. Resources expunged.", { id: toastId });
        if (!customSelected) setSelectedIds(new Set());
        router.refresh();
    } catch (e: any) {
        toast.error(e.message || "System architecture anomaly.", { id: toastId });
    }
  };

  const executeDelete = (id: string) => {
     if (confirm("WARNING: Irreversible data deletion. Proceed?")) {
        executeBulkAction('delete', new Set([id]));
     }
  };

  return (
    <div className="flex flex-col space-y-4">


      {/* Main Grid Table */}
      <div className="overflow-x-auto pt-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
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
                        <span className="text-[12px] font-display font-semibold text-gray-900">#{prod.sku || prod.id.slice(-8).toUpperCase()}</span>
                        <span className="text-[11px] font-display text-gray-500 mt-0.5">{prod._creationTime ? new Date(prod._creationTime).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Unknown Date'}</span>
                     </div>
                  </td>
                  <td className="p-3">
                     <div className="flex flex-col">
                        <span className="text-[12px] font-display font-semibold text-gray-900">{prod.price}</span>
                     </div>
                  </td>
                  <td className="p-3 text-[13px] font-display font-medium text-gray-700">
                     {prod.total_stock !== undefined && prod.total_stock !== null ? prod.total_stock.toLocaleString() : "0"}
                  </td>
                  <td className="p-3">
                     <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${statusPill}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${statusDot}`}></div>
                        {statusText}
                     </span>
                  </td>
                  <td className="p-3" onClick={(e) => { e.stopPropagation(); executeDelete(prod.id); }}>
                     <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 text-ink rounded-lg transition-colors" title="Delete Product">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                     </button>
                  </td>
                </tr>
              );
            }) : (
               <tr>
                 <td colSpan={6} className="p-16 text-center text-[13px] font-display text-gray-400">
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
