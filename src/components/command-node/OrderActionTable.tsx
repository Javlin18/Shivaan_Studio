"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function OrderActionTable({ orders }: { orders: any[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelectAll = () => {
    if (selectedIds.size === orders.length && orders.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(orders.map(o => o.id)));
    }
  };

  const toggleRow = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const executeLedgerExport = async () => {
    if (selectedIds.size === 0) return;
    const toastId = toast.loading("Formulating absolute CSV ledgers...");

    try {
      const selectedOrders = orders.filter(o => selectedIds.has(o.id));
      const csvRows = ['ID,Client,Email,Amount,Status,Date'];
      for (const o of selectedOrders) {
        csvRows.push(`${o.id},"${o.client_name || ''}","${o.client_email || ''}",${o.total_amount},${o.status},${new Date(o.created_at).toISOString()}`);
      }
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shivaan_ledger_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast.success("Ledger downloaded.", { id: toastId });
      setSelectedIds(new Set());
    } catch(e) {
      toast.error("Failed to execute export.", { id: toastId });
    }
  };

  return (
    <div className="border border-line bg-canvas">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-ink">
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink w-12">
              <input 
                type="checkbox" 
                checked={orders.length > 0 && selectedIds.size === orders.length}
                onChange={toggleSelectAll}
                className="appearance-none w-4 h-4 border border-ink/40 checked:bg-ink cursor-pointer" 
              />
            </th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Docket</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Timestamp</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Client Entity</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Valuation</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          
          {orders.length === 0 ? (
             <tr>
               <td colSpan={6} className="p-10 text-center text-sm font-display uppercase tracking-widest text-ink/50">
                  No active transaction ledgers.
               </td>
             </tr>
          ) : (
            orders.map((order) => {
              const isProcessing = order.status.toLowerCase() === 'processing';
              const ts = new Date(order.created_at);
              const dateStr = ts.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
              const timeStr = ts.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
              
              const isSelected = selectedIds.has(order.id);

              let textColorClass = 'text-ink';
              let pointerClass = 'bg-ink';

              if (order.status === 'Pending Payment') {
                textColorClass = 'text-[#d9534f]';
                pointerClass = 'bg-[#d9534f]';
              } else if (order.status === 'Processing' || order.status === 'Paid') {
                textColorClass = 'text-orange-800';
                pointerClass = 'bg-orange-600';
              } else if (order.status === 'Delivered') {
                textColorClass = 'text-emerald-800';
                pointerClass = 'bg-emerald-600';
              }

              return (
                <tr 
                  key={order.id} 
                  onClick={() => router.push('/command-node/orders/' + order.id)}
                  className={`transition-colors group cursor-pointer ${isSelected ? 'bg-gray-100' : 'hover:bg-[#fafafa]'}`}
                >
                  <td className="p-5" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => toggleRow(order.id)}
                      className="appearance-none w-3 h-3 border border-line checked:bg-ink cursor-pointer" 
                    />
                  </td>
                  <td className="p-5 text-[11px] font-display text-ink font-semibold tracking-widest">{order.id}</td>
                  <td className="p-5 text-[11px] font-display text-ink/60">{dateStr}, {timeStr}</td>
                  <td className="p-5">
                    <p className="text-[11px] font-display text-ink tracking-wide uppercase font-semibold">{order.client_name || "Guest Entity"}</p>
                    <p className="text-[9px] font-display text-ink/40 tracking-wider lowercase">{order.client_email || "N/A"}</p>
                  </td>
                  <td className="p-5 text-[11px] font-display text-ink tracking-wide font-medium">INR {order.total_amount?.toLocaleString() || "0"}</td>
                  <td className="p-5">
                    <div className="flex flex-col gap-1.5">
                      <span className={`text-[9px] font-display uppercase tracking-widest flex items-center gap-2 ${textColorClass}`}>
                        <span className={`w-1 h-1 ${pointerClass}`}></span> {order.status}
                      </span>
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
        <span className="text-xs font-display font-medium uppercase tracking-widest text-ink/60">{selectedIds.size} Nodes Selected</span>
        <div className="flex gap-4">
           <button 
             className="text-xs font-display font-semibold uppercase tracking-widest text-ink hover:text-ink/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
             disabled={selectedIds.size === 0}
           >
             Generate Labels
           </button>
           <button 
             onClick={executeLedgerExport}
             className="text-xs font-display font-semibold uppercase tracking-widest text-ink hover:text-ink/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
             disabled={selectedIds.size === 0}
           >
             Export Ledgers
           </button>
        </div>
      </div>
    </div>
  );
}
