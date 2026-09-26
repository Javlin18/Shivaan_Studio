import { query, initializeDatabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function DashboardOverview() {
  // Gracefully validate database tables and construct them if missing via IF NOT EXISTS
  await initializeDatabase();

  let totalRevenue = 0;
  let totalOrders = 0;
  let returnsPending = 0;
  let lowStockAlerts = 0;

  try {
    const revRes = await query(`SELECT SUM(total_amount) as total FROM orders WHERE status = 'Paid' AND created_at >= NOW() - INTERVAL 30 DAY`);
    totalRevenue = parseFloat(revRes[0]?.total || '0') || 0;

    const ordRes = await query(`SELECT COUNT(*) as count FROM orders WHERE created_at >= NOW() - INTERVAL 30 DAY`);
    totalOrders = ordRes[0]?.count || 0;

    const retRes = await query(`SELECT COUNT(*) as count FROM orders WHERE status = 'Return'`);
    returnsPending = retRes[0]?.count || 0;

    const stockRes = await query(`SELECT COUNT(*) as count FROM product_variants WHERE stock < 5`);
    lowStockAlerts = stockRes[0]?.count || 0;
  } catch (e) {
    console.error("Failed to sync backend metrics:", e);
  }

  const formattedRevenue = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalRevenue);

  return (
    <div>
      <h1 className="text-lg" style={{ fontSize: '28px', letterSpacing: '0.05em', marginBottom: '12px' }}>Dashboard Overview</h1>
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
