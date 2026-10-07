'use client';

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function DashboardOverview() {
  const data = useQuery(api.admin.getDashboardMetricsAdmin, {});
  
  const totalRevenue = data?.totalRevenue || 0;
  const totalOrders = data?.totalOrders || 0;
  const returnsPending = data?.returnsPending || 0;
  const lowStockAlerts = data?.lowStockAlerts || 0;

  const formattedRevenue = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalRevenue);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2 capitalize">Dashboard Overview</h1>
      <p className="text-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '10px', marginBottom: '40px' }}>Welcome to your enterprise command center.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Total Revenue (30d)</p>
          <p className="text-3xl font-medium tracking-tight">{formattedRevenue}</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Total Orders (30d)</p>
          <p className="text-3xl font-medium tracking-tight">{totalOrders}</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Pending Returns</p>
          <p className="text-3xl font-medium tracking-tight">{returnsPending}</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-red-900 transition-colors cursor-default relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
          <p className="text-[10px] font-medium text-red-600 uppercase tracking-widest mb-3">Low Stock Alerts</p>
          <p className="text-3xl font-medium tracking-tight text-red-600">{lowStockAlerts}</p>
        </div>
      </div>
    </div>
  );
}
