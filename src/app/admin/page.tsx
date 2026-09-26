export default function DashboardOverview() {
  return (
    <div>
      <h1 className="text-lg" style={{ fontSize: '28px', letterSpacing: '0.05em', marginBottom: '12px' }}>Dashboard Overview</h1>
      <p className="text-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '10px', marginBottom: '40px' }}>Welcome to your enterprise command center.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Total Revenue (30d)</p>
          <p className="text-3xl font-medium tracking-tight">₹0</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Total Orders (30d)</p>
          <p className="text-3xl font-medium tracking-tight">0</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-ink transition-colors cursor-default">
          <p className="text-[10px] font-medium text-ink/50 uppercase tracking-widest mb-3">Pending Returns</p>
          <p className="text-3xl font-medium tracking-tight">0</p>
        </div>
        <div className="p-8 border border-line bg-canvas hover:border-red-900 transition-colors cursor-default relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
          <p className="text-[10px] font-medium text-red-600 uppercase tracking-widest mb-3">Low Stock Alerts</p>
          <p className="text-3xl font-medium tracking-tight text-red-600">0</p>
        </div>
      </div>
    </div>
  )
}
