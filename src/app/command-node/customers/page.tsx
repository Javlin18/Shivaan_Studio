import React from 'react';
import { query } from '@/lib/db';
import ReferralCodeManager from '@/components/command-node/ReferralCodeManager';

export default async function CustomersModule() {
  let users: any[] = [];
  
  try {
    users = await query(`
      SELECT 
        u.id, u.name, u.email, u.created_at,
        COUNT(o.id) as order_count,
        SUM(COALESCE(o.total_amount, 0)) as lifetime_value
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
  } catch(e) {
    console.error("Failed to query clients", e);
  }

  let referralCodes: any[] = [];
  try {
    referralCodes = await query(`SELECT * FROM referral_codes ORDER BY created_at DESC`);
  } catch (e) {
    console.error("Failed to fetch referral codes:", e);
  }

  return (
    <div className="space-y-12">
      {/* Editorial Header */}
      <div className="flex justify-between items-end border-b border-ink/10 pb-8">
        <div>
          <h1 className="text-2xl font-semibold mb-2 capitalize">Client Directory</h1>
          <p className="text-sm font-display text-ink/70 mt-3 tracking-wide">Identity management, loyalty thresholds, and lifetime valuations.</p>
        </div>
      </div>

      {/* Stark Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <select className="px-4 py-3 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none appearance-none cursor-pointer focus:border-ink transition-colors">
          <option>All Clients</option>
          <option>High Net Worth (&gt;1L INR)</option>
          <option>Dormant (90d+)</option>
        </select>

        <div className="flex-1"></div>
        
        <input 
          type="text" 
          placeholder="SEARCH IDENTITY VAULT..." 
          className="px-6 py-3 w-80 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none placeholder:text-ink/40 focus:border-ink transition-colors"
        />
      </div>

      {/* Monochromatic Ledger Table */}
      <div className="border border-line bg-canvas">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink w-12"><input type="checkbox" className="appearance-none w-4 h-4 border border-ink/40 checked:bg-ink cursor-pointer" /></th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Entity Profile</th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Registration</th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Transaction Count</th>
              <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Lifetime Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            
            {users.length === 0 ? (
               <tr>
                 <td colSpan={5} className="p-10 text-center text-sm font-display uppercase tracking-widest text-ink/50">
                    Identity vault is currently empty.
                 </td>
               </tr>
            ) : (
              users.map((user) => {
                const ts = new Date(user.created_at);
                const dateStr = ts.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

                return (
                  <tr key={user.id} className="hover:bg-[#fafafa] transition-colors group cursor-pointer">
                    <td className="p-5"><input type="checkbox" className="appearance-none w-3 h-3 border border-line checked:bg-ink cursor-pointer" /></td>
                    <td className="p-5">
                      <p className="text-[12px] font-display text-ink tracking-wide uppercase font-semibold">{user.name || "Guest Entity"}</p>
                      <p className="text-[10px] font-display text-ink/40 tracking-wider lowercase">{user.email || "N/A"}</p>
                    </td>
                    <td className="p-5 text-[11px] font-display text-ink/60">{dateStr}</td>
                    <td className="p-5 text-[11px] font-display text-ink tracking-wide">{user.order_count} ORDERS</td>
                    <td className="p-5 text-[12px] font-display font-medium text-ink tracking-wide">
                        INR {parseInt(user.lifetime_value).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        
        {/* Bulk Action Strip */}
        <div className="border-t border-line p-5 flex justify-between items-center bg-gray-50/50">
          <span className="text-[11px] font-display font-medium uppercase tracking-widest text-ink/60">0 Clients Selected</span>
          <div className="flex gap-4">
             <button className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink hover:text-ink/60 transition-colors">Export Cohort</button>
             <button className="text-[11px] font-display font-semibold uppercase tracking-widest text-red-600 hover:text-red-400 transition-colors">Revoke Access</button>
          </div>
        </div>
      </div>

      <ReferralCodeManager activeCodes={referralCodes} />
    </div>
  )
}
