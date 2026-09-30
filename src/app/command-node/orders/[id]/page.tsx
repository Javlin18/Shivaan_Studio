import React from 'react';
import { query } from '@/lib/db';
import Link from 'next/link';
import OrderStatusController from '@/components/command-node/OrderStatusController';

export const dynamic = 'force-dynamic';

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  let order: any = null;
  let items: any[] = [];
  let userTarget: any = null;
  
  try {
     const orderRes = await query(`
       SELECT o.*, TO_CHAR(o.created_at, 'YYYY-MM-DD"T"HH24:MI:SS.000"Z"') as time_iso
       FROM orders o 
       WHERE o.id = ?
     `, [id]);
     
     order = orderRes[0];
     
     if (order) {
       const userRes = await query(`SELECT name, email, address FROM users WHERE id = ?`, [order.user_id]);
       userTarget = userRes[0];
       
       // Try catching order_items if it exists, safely dropping if missing for legacy resilience
       try {
         const rawItems = await query(`
           SELECT oi.*, p.title, p.sku, p.base_img 
           FROM order_items oi
           JOIN products p ON oi.product_id = p.id
           WHERE oi.order_id = ?
         `, [id]);

         // Automatically aggregate identical assets of the same struct variant (Scaling Magnitude) 
         const aggMap: Record<string, any> = {};
         for (const item of rawItems) {
            const key = `${item.product_id}_${item.size}`;
            if (!aggMap[key]) {
                 aggMap[key] = { ...item, quantity: 1 };
            } else {
                 aggMap[key].quantity += 1;
            }
         }
         items = Object.values(aggMap);
       } catch(e) {}
     }
  } catch(e) {
    console.error("Failed to extract full order ledger target details", e);
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center p-20 border border-line bg-canvas">
         <p className="text-xl font-display font-medium text-ink tracking-widest uppercase mb-4">Ledger Missing</p>
         <p className="text-xs font-display text-ink/60 uppercase tracking-widest">Transaction {id} was not cleanly recovered from the architecture.</p>
         <Link href="/command-node/orders" className="mt-8 px-6 py-3 border border-ink text-ink text-xs font-display font-semibold uppercase tracking-widest hover:bg-ink hover:text-canvas transition-colors">
            Return to Protocol
         </Link>
      </div>
    );
  }
  
  // Safely parse the exact shipping address strictly inserted during checkout override, failing back to identity map
  let activeAddress: any = null;
  if (order.shipping_address) {
     try {
       activeAddress = typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address;
     } catch(e){}
  } else if (userTarget?.address) {
     try {
       const parsed = JSON.parse(userTarget.address);
       activeAddress = Array.isArray(parsed) ? parsed[0] : parsed;
     } catch(e){}
  }
  
  const ts = new Date(order.time_iso);
  const timeFormatted = ts.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).toUpperCase();
  
  return (
    <div className="space-y-8 max-w-[1000px]">
      
      {/* Editorial Trace Node */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/command-node/orders" className="text-xs font-display uppercase tracking-widest text-ink hover:text-ink/60 transition-colors border-b border-ink/20 pb-0.5">Orders Protocol</Link>
        <span className="text-xs text-ink/30">/</span>
        <span className="text-xs font-display uppercase tracking-widest text-ink/50">{id}</span>
      </div>

      <div className="flex justify-between items-end border-b-2 border-ink pb-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2 capitalize leading-none">{id}</h1>
          <div className="flex flex-col gap-1">
             <p className="text-[9px] font-display text-ink/40 tracking-widest uppercase">Razorpay Verification ID</p>
             <p className="text-[12px] font-display text-ink font-semibold tracking-widest mb-2">{order.razorpay_id || "NOT CAPTURED (LEGACY OR UNAUTHENTICATED)"}</p>
             <p className="text-[9px] font-display text-ink/40 tracking-widest uppercase">Transaction Matrix Time</p>
             <p className="text-[12px] font-display text-ink font-semibold tracking-widest">{timeFormatted}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-display text-ink/50 tracking-widest uppercase mb-1">Valuation</p>
          <p className="text-xl font-display uppercase tracking-widest text-ink font-semibold">INR {parseFloat(order.total_amount).toLocaleString()}</p>
          <OrderStatusController orderId={id} currentStatus={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Client Identity Block */}
        <div className="border border-line bg-canvas p-6">
          <h3 className="text-[10px] font-display uppercase tracking-widest text-ink/50 mb-6 border-b border-line pb-3">Identity Entity Target</h3>
          <div className="space-y-4">
             <div>
                <p className="text-[9px] font-display uppercase tracking-widest text-ink/40 mb-1">Entity Name</p>
                <p className="text-[12px] font-display font-medium tracking-wide uppercase text-ink">{userTarget?.name || (activeAddress?.fName + ' ' + activeAddress?.lName) || "UNKNOWN"}</p>
             </div>
             <div>
                <p className="text-[9px] font-display uppercase tracking-widest text-ink/40 mb-1">Registered Mail</p>
                <p className="text-[12px] font-display font-medium tracking-wide lowercase text-ink">{userTarget?.email || "UNKNOWN"}</p>
             </div>
             <div>
                <p className="text-[9px] font-display uppercase tracking-widest text-ink/40 mb-1">Communications Node (Mobile)</p>
                <p className="text-[12px] font-display font-medium tracking-widest uppercase text-ink">{activeAddress?.phone || "NOT PROVIDED"}</p>
             </div>
          </div>
        </div>

        {/* Client Routing Block */}
        <div className="border border-line bg-canvas p-6">
          <h3 className="text-[10px] font-display uppercase tracking-widest text-ink/50 mb-6 border-b border-line pb-3">Physical Routing Map</h3>
          {activeAddress ? (
            <div className="space-y-2">
               <p className="text-[12px] font-display text-ink uppercase tracking-wide leading-relaxed">
                  {activeAddress.address1} <br/>
                  {activeAddress.apt && <>{activeAddress.apt}<br/></>}
                  {activeAddress.city}, {activeAddress.state} <br/>
                  ZIP: {activeAddress.zip}
               </p>
            </div>
          ) : (
            <p className="text-[11px] font-display text-ink/40 uppercase tracking-widest">No mapping registered.</p>
          )}
        </div>
      </div>

      {/* Product Asset Array */}
      <h3 className="text-[11px] font-display uppercase tracking-widest text-ink font-semibold mt-12 mb-4 border-b border-ink/20 pb-4">Extracted Assets ({items.length})</h3>
      
      <div className="border border-line bg-canvas overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead>
                <tr className="border-b border-line bg-gray-50/50">
                    <th className="p-4 text-[9px] font-display uppercase tracking-widest text-ink/60">Asset Map</th>
                    <th className="p-4 text-[9px] font-display uppercase tracking-widest text-ink/60 text-center">SKU</th>
                    <th className="p-4 text-[9px] font-display uppercase tracking-widest text-ink/60 text-right">Magnitude</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-line">
                {items.length === 0 ? (
                    <tr>
                         <td colSpan={3} className="p-8 text-center text-[10px] font-display uppercase tracking-widest text-ink/40">
                             No asset payloads discovered. Check local sync blocks.
                         </td>
                    </tr>
                ) : (
                    items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                            <td className="p-4 flex items-center gap-4">
                                {item.base_img ? (
                                    <div className="w-12 h-16 bg-gray-100 border border-line flex-shrink-0" style={{ backgroundImage: `url(${item.base_img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
                                ) : (
                                    <div className="w-12 h-16 bg-gray-100 border border-line flex-shrink-0"></div>
                                )}
                                <div>
                                   <p className="text-[11px] font-display text-ink font-semibold uppercase tracking-wider">{item.title || "UNKNOWN ASSET"}</p>
                                   <p className="text-[9px] font-display text-ink/60 uppercase tracking-widest mt-1">Struct Size: {item.size}</p>
                                </div>
                            </td>
                            <td className="p-4 text-center">
                                <span className="text-[9px] bg-ink text-canvas py-1 px-2 font-display uppercase tracking-widest">{item.sku || "N/A"}</span>
                            </td>
                            <td className="p-4 text-right">
                                <span className="text-[11px] font-display text-ink font-medium tracking-widest">{item.quantity}</span>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
      </div>

    </div>
  )
}
