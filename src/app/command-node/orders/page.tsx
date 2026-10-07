import React from 'react';
import OrderActionTable from '@/components/command-node/OrderActionTable';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default async function OrdersModule() {
  let orders: any[] = [];
  
  try {
    const rawOrders = await client.query(api.admin.getOrdersAdmin, {});
    orders = rawOrders || [];
  } catch(e) {
    console.error("Failed to extract orders graph nodes", e);
  }

  return (
    <div className="space-y-12">
      {/* Editorial Header */}
      <div className="flex justify-between items-end border-b border-ink/10 pb-8">
        <div>
          <h1 className="text-2xl font-semibold mb-2 capitalize">Orders Protocol</h1>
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
