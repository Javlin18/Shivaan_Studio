'use client';

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

type Timeframe = "today" | "7d" | "30d" | "this_month" | "all_time";

const timeframeLabels: Record<Timeframe, string> = {
  "today": "Today",
  "7d": "Last 7 Days",
  "30d": "Last 30 Days",
  "this_month": "This Month",
  "all_time": "All Time"
};

export default function DashboardOverview() {
  const [timeframe, setTimeframe] = useState<Timeframe>("30d");
  
  const data = useQuery(api.admin.getDashboardMetricsAdmin, { timeframe });
  
  const totalRevenue = data?.totalRevenue || 0;
  const totalOrders = data?.totalOrders || 0;
  const returnsPending = data?.returnsPending || 0;
  const lowStockAlerts = data?.lowStockAlerts || 0;

  const formattedRevenue = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalRevenue);

  return (
    <div>
      <div className="flex justify-between items-start mb-10">
        <div>
           <h1 className="text-2xl font-semibold mb-2 capitalize">Dashboard Overview</h1>
           <p className="text-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '10px' }}>Welcome to your enterprise command center.</p>
        </div>
        <div>
           <select 
              value={timeframe} 
              onChange={(e) => setTimeframe(e.target.value as Timeframe)}
              className="bg-transparent border border-line text-xs font-display uppercase tracking-widest text-ink outline-none px-4 py-2 hover:border-ink transition-colors cursor-pointer appearance-none shadow-sm"
              style={{ backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-chevron-down"><polyline points="6 9 12 15 18 9"></polyline></svg>')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '36px' }}
           >
              {Object.entries(timeframeLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
           </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default relative">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Total Revenue ({timeframeLabels[timeframe]})</p>
          <p className="text-3xl font-medium tracking-tight">{formattedRevenue}</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Total Orders ({timeframeLabels[timeframe]})</p>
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
