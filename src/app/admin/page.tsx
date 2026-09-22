"use client";

import { useState } from "react";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function AdminDashboard() {
  const { data: session, status } = useSession({ required: true });
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  
  const [activeTab, setActiveTab] = useState<'orders' | 'promos' | 'referrals'>('orders');

  const { data: orders, error: ordersError } = useSWR('/api/admin/orders', fetcher, { refreshInterval: 2000 });
  const { data: promos, mutate: mutatePromos } = useSWR('/api/admin/promos', fetcher, { refreshInterval: 5000 });
  const { data: referrals } = useSWR('/api/admin/referrals', fetcher, { refreshInterval: 5000 });

  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState('');

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = toast.loading("Generating Secure Promo...");
    try {
      const res = await fetch('/api/admin/promos', {
        method: 'POST',
        body: JSON.stringify({ code: promoCode, discount: parseInt(promoDiscount) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      toast.success(`Promo Code ${promoCode.toUpperCase()} Deployed!`, { id });
      setPromoCode(''); setPromoDiscount('');
      mutatePromos(); // Force SWR to recalculate immediately
    } catch(err: any) {
      toast.error(err.message, { id });
    }
  };

  if (status === "loading") return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Authenticating Executive...</div>;

  if (!isAdminUnlocked) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-dark)', color: 'var(--color-light)' }}>
        <form onSubmit={(e) => { e.preventDefault(); if (passcode === 'GAURAV2026') { setIsAdminUnlocked(true); toast.success("Access Granted."); } else { toast.error("Invalid Admin Code."); setPasscode(''); } }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', padding: '48px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <h1 className="text-xl" style={{ fontFamily: 'var(--font-shivaan)', fontStyle: 'italic', letterSpacing: '0.1em' }}>Restricted Grid</h1>
          <p style={{ color: '#a0a0a0', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Please enter executive admin code</p>
          <input type="password" value={passcode} onChange={e => setPasscode(e.target.value)} style={{ padding: '16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', textAlign: 'center', outline: 'none', letterSpacing: '0.5em' }} autoFocus />
          <button type="submit" style={{ padding: '16px 32px', background: 'var(--color-light)', color: 'var(--color-dark)', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px', cursor: 'pointer', border: 'none', width: '100%' }}>Decrypt</button>
        </form>
      </main>
    )
  }

  const TabButton = ({ label, tab }: { label: string, tab: any }) => (
    <button 
      onClick={() => setActiveTab(tab)}
      style={{ padding: '12px 24px', background: activeTab === tab ? 'var(--color-dark)' : 'transparent', color: activeTab === tab ? 'var(--color-canvas)' : 'var(--color-dark)', border: '1px solid var(--color-lines)', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px', cursor: 'pointer', fontWeight: activeTab === tab ? 600 : 400 }}
    >
      {label}
    </button>
  );

  return (
    <main style={{ minHeight: '100vh', padding: '120px 48px', maxWidth: '1400px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid var(--color-lines)', paddingBottom: '32px', marginBottom: '32px' }}>
        <div>
           <h1 className="text-xl" style={{ fontFamily: 'var(--font-shivaan)', fontStyle: 'italic', marginBottom: '16px' }}>Couture Command Center</h1>
           <p className="text-secondary">Executive Hash: {session?.user?.email}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '48px' }}>
        <TabButton label="Order Manifest" tab="orders" />
        <TabButton label="Promo Generator" tab="promos" />
        <TabButton label="Referral Network" tab="referrals" />
      </div>

      {activeTab === 'orders' && (
        <section>
          <h2 className="text-lg" style={{ marginBottom: '24px' }}>Live Order Manifest</h2>
          {ordersError && <p style={{ color: '#ff4444' }}>Error connecting to Database.</p>}
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-lines)', color: 'var(--color-dark)', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px' }}>
                  <th style={{ padding: '16px' }}>Order Ref</th>
                  <th style={{ padding: '16px' }}>Client</th>
                  <th style={{ padding: '16px' }}>Amount (INR)</th>
                  <th style={{ padding: '16px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders?.map((order: any) => (
                  <tr key={order.id} style={{ borderBottom: '1px solid var(--color-lines)' }}>
                    <td style={{ padding: '16px', fontWeight: 500 }}>{order.id.slice(0, 8)}</td>
                    <td style={{ padding: '16px' }}>{order.email}</td>
                    <td style={{ padding: '16px' }}>₹{order.total_amount.toLocaleString()}</td>
                    <td style={{ padding: '16px' }}>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'promos' && (
        <section style={{ display: 'flex', gap: '64px' }}>
          <div style={{ flex: 1 }}>
            <h2 className="text-lg" style={{ marginBottom: '24px' }}>Generate Secure Promo</h2>
            <form onSubmit={handleCreatePromo} style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'var(--color-lines)', padding: '32px' }}>
              <input required placeholder="Code (e.g. BESPOKE25)" style={{ padding: '16px', outline: 'none' }} value={promoCode} onChange={e => setPromoCode(e.target.value)} />
              <input required type="number" placeholder="Discount Percentage (e.g. 15)" style={{ padding: '16px', outline: 'none' }} value={promoDiscount} onChange={e => setPromoDiscount(e.target.value)} />
              <button type="submit" className="btn-primary" style={{ marginTop: '16px' }}>Deploy to Grid</button>
            </form>
          </div>
          <div style={{ flex: 2 }}>
            <h2 className="text-lg" style={{ marginBottom: '24px' }}>Active Promos</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
               <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-lines)', color: 'var(--color-dark)', textTransform: 'uppercase', fontSize: '11px' }}>
                    <th style={{ padding: '16px' }}>Code</th>
                    <th style={{ padding: '16px' }}>Discount</th>
                    <th style={{ padding: '16px' }}>Status</th>
                  </tr>
               </thead>
               <tbody>
                  {promos?.map((promo: any) => (
                    <tr key={promo.id} style={{ borderBottom: '1px solid var(--color-lines)' }}>
                      <td style={{ padding: '16px', fontWeight: 500 }}>{promo.code}</td>
                      <td style={{ padding: '16px' }}>{promo.discount_percentage}%</td>
                      <td style={{ padding: '16px', color: promo.is_active ? 'green' : 'red' }}>{promo.is_active ? 'Active' : 'Disabled'}</td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'referrals' && (
        <section>
          <h2 className="text-lg" style={{ marginBottom: '24px' }}>Referral Network Matrix</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
             <thead>
                <tr style={{ borderBottom: '1px solid var(--color-lines)', color: 'var(--color-dark)', textTransform: 'uppercase', fontSize: '11px' }}>
                  <th style={{ padding: '16px' }}>Ambassador (Referrer)</th>
                  <th style={{ padding: '16px' }}>New Client (Referred)</th>
                  <th style={{ padding: '16px' }}>Status</th>
                </tr>
             </thead>
             <tbody>
                {referrals?.length === 0 ? (
                  <tr><td colSpan={3} style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-secondary)' }}>No active referrals.</td></tr>
                ) : referrals?.map((ref: any) => (
                  <tr key={ref.id} style={{ borderBottom: '1px solid var(--color-lines)' }}>
                    <td style={{ padding: '16px', fontWeight: 500 }}>{ref.referrer_email}</td>
                    <td style={{ padding: '16px' }}>{ref.referred_email}</td>
                    <td style={{ padding: '16px' }}>{ref.status}</td>
                  </tr>
                ))}
             </tbody>
          </table>
        </section>
      )}

    </main>
  );
}
