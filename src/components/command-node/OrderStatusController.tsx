"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const STATUS_DICTIONARY = [
  "Processing",
  "Preparing your order",
  "Shipped",
  "Out for delivery",
  "Delivered"
];

export default function OrderStatusController({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const [val, setVal] = useState(currentStatus || "Processing");
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  const [deleteStage, setDeleteStage] = useState(0);

  const handleUpdate = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newTarget = e.target.value;
    setVal(newTarget);
    setUpdating(true);
    
    let toastId;
    try { toastId = toast.loading("Mutating Logistics Engine..."); } catch(err){}
    
    try {
       const res = await fetch(`/api/command-node/orders/${orderId}`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ status: newTarget })
       });
       
       if (!res.ok) throw new Error("Sync Failed");
       
       try { toast.success(`Status explicitly locked to ${newTarget}`, { id: toastId }); } catch(err){}
       router.refresh(); 
    } catch (e: any) {
       try { toast.error("Framework Error updating node.", { id: toastId }); } catch(err){}
       setVal(currentStatus);
    } finally {
       setUpdating(false);
    }
  };

  const handleDestruction = async () => {
    if (deleteStage === 0) {
       setDeleteStage(1);
       // Auto reset after 3 seconds
       setTimeout(() => setDeleteStage(0), 3000);
       return;
    }
    
    let toastId;
    try { toastId = toast.loading("Eradicating Ledger..."); } catch(err){}
    
    try {
      const res = await fetch(`/api/command-node/orders/${orderId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error("Destruction sequence failed");
      
      try { toast.success("Order destroyed securely.", { id: toastId }); } catch(err){}
      router.push('/command-node/orders');
    } catch(e) {
      try { toast.error("Framework Error deleting node.", { id: toastId }); } catch(err){}
      setDeleteStage(0);
    }
  };

  return (
    <div className="flex flex-col gap-1 items-end mt-4">
      <p className="text-[9px] font-display text-ink/40 tracking-widest uppercase">Fulfillment Signal Override</p>
      <div className="flex items-center gap-3">
        {deleteStage === 1 ? (
           <button 
             onClick={handleDestruction}
             className="text-canvas bg-[#d9534f] hover:bg-[#c9302c] transition-colors border-none py-1.5 px-3 uppercase tracking-widest text-[9px] font-display font-semibold cursor-pointer"
           >
             Confirm Eradicate
           </button>
        ) : (
           <button 
             onClick={handleDestruction}
             title="Eradicate Ledger"
             className="text-[#d9534f] hover:text-[#c9302c] transition-colors bg-transparent border-none p-1 cursor-pointer"
           >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
           </button>
        )}
        
        <div className="relative">
           <select 
             value={val} 
             onChange={handleUpdate} 
             disabled={updating}
             className="appearance-none bg-transparent border border-ink text-[11px] font-display text-ink uppercase tracking-widest px-4 py-2 pr-10 cursor-pointer outline-none hover:bg-ink hover:text-canvas transition-colors disabled:opacity-50"
           >
             {!STATUS_DICTIONARY.includes(currentStatus) && (
                <option value={currentStatus} className="bg-canvas text-ink">{currentStatus}</option>
             )}
             {STATUS_DICTIONARY.map((s) => (
                <option key={s} value={s} className="bg-canvas text-ink">{s}</option>
             ))}
           </select>
           <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-3 h-3 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
           </div>
        </div>
      </div>
    </div>
  );
}
