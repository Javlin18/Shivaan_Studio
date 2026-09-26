'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ReferralCodeManager({ activeCodes }: { activeCodes: any[] }) {
  const router = useRouter();
  const [newCode, setNewCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    setLoading(true);
    const toastId = toast.loading("Spawning cryptographic referral node...");

    try {
      const res = await fetch('/api/command-node/referral-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: newCode, owner_id: 'System Root' })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Referral Generated", { id: toastId });
        setNewCode('');
        router.refresh();
      } else {
        toast.error(data.error || "Generation Conflict", { id: toastId });
      }
    } catch(err) {
      toast.error("Network Architecture Failure.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-line bg-canvas mt-12">
      <div className="flex justify-between items-center border-b border-line p-5">
         <h2 className="text-[13px] font-display font-semibold uppercase tracking-widest text-ink">Referral / Influencer Matrices</h2>
         
         <form onSubmit={handleGenerate} className="flex gap-4 items-center">
            <input 
              type="text" 
              value={newCode}
              onChange={e => setNewCode(e.target.value.toUpperCase())}
              placeholder="GENERATE VIP CODE..." 
              className="px-4 py-2 w-64 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none placeholder:text-ink/40 focus:border-ink transition-colors"
            />
            <button 
              disabled={loading}
              type="submit" 
              className="px-6 py-2 text-xs font-display font-semibold uppercase tracking-widest bg-ink text-canvas hover:bg-ink/80 transition-colors disabled:opacity-50"
            >
              Spawn Node
            </button>
         </form>
      </div>

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-ink">
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Access Code (Cryptographic)</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Entity Anchor</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Initialization Date</th>
            <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink text-right">Confirmed Utilization Volume</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {activeCodes.length === 0 ? (
             <tr>
               <td colSpan={4} className="p-10 text-center text-sm font-display uppercase tracking-widest text-ink/50">
                  No referral nodes active in the current memory block.
               </td>
             </tr>
          ) : (
            activeCodes.map((ref) => {
              const ts = new Date(ref.created_at);
              const dateStr = ts.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

              return (
                <tr key={ref.code} className="hover:bg-[#fafafa] transition-colors group">
                  <td className="p-5">
                    <p className="text-[13px] font-mono text-ink tracking-[0.2em] font-bold">{ref.code}</p>
                  </td>
                  <td className="p-5 text-[11px] font-display text-ink/60 uppercase tracking-widest">{ref.owner_id || "System Root"}</td>
                  <td className="p-5 text-[11px] font-display text-ink/60 uppercase tracking-widest">{dateStr}</td>
                  <td className="p-5 text-right">
                      <span className="inline-block px-3 py-1 bg-ink text-canvas text-[11px] font-mono font-bold tracking-widest">
                        {ref.usage_count} SUCCESS
                      </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
