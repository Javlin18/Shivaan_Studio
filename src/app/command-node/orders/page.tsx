import React from 'react';
import { query } from '@/lib/db';
import OrderActionTable from '@/components/command-node/OrderActionTable';

export default async function OrdersModule() {
  let orders: any[] = [];
  
  try {
    orders = await query(`
      SELECT o.id, o.total_amount, o.status, DATE_FORMAT(o.created_at, '%Y-%m-%dT%T.000Z') as created_at, u.name as client_name, u.email as client_email 
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);
  } catch(e) {
    console.error("Failed to query orders", e);
  }

  return (
    <div className="space-y-12">
      {/* Editorial Header */}
      <div className="flex justify-between items-end border-b border-ink/10 pb-8">
        <div>
          <h1 className="text-2xl font-display uppercase tracking-widest text-ink font-medium">Orders Protocol</h1>
          <p className="text-sm font-display text-ink/70 mt-3 tracking-wide">Fulfillment processing, logistics routing, and transaction ledgers.</p>
        </div>
        <button className="px-6 py-3 bg-ink text-canvas text-[11px] font-display uppercase tracking-widest font-semibold hover:bg-ink/80 transition-colors">
          Create Entry
        </button>
      </div>

      {/* Stark Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <select className="px-4 py-3 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none appearance-none cursor-pointer focus:border-ink transition-colors">
          <option>All Orders</option>
          <option>Pending Fulfillment</option>
          <option>In Transit</option>
          <option>Delivered</option>
        </select>
        
        <select className="px-4 py-3 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none appearance-none cursor-pointer focus:border-ink transition-colors">
          <option>All Gateways</option>
          <option>Stripe / Razorpay</option>
          <option>Cash on Delivery</option>
        </select>

        <div className="flex-1"></div>
        
        <input 
          type="text" 
          placeholder="SEARCH ID OR CLIENT..." 
          className="px-6 py-3 w-80 text-xs font-display font-medium uppercase tracking-wider bg-transparent border border-ink/30 text-ink outline-none placeholder:text-ink/40 focus:border-ink transition-colors"
        />
      </div>

      {/* Hydrated Client Action Table */}
      <OrderActionTable orders={orders} />
    </div>
  )
}
