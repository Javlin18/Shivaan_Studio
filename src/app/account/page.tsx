"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function AccountDashboard() {
  const { data: session, status, update } = useSession({ required: true });
  const [activeTab, setActiveTab] = useState('profile'); // default
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const [editingName, setEditingName] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);

  const handleIdentityUpdate = async (field: 'name'|'phone', value: string) => {
     if(!value) return;
     const mutationId = toast.loading(`Updating ${field}...`);
     try {
        const payload = { [field]: value };
        const res = await fetch('/api/account/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if(!res.ok) throw new Error("Sync Failed");
        toast.success(`Identity matrix updated.`, { id: mutationId });
        if (field === 'name') setEditingName(false);
        if (field === 'phone') setEditingPhone(false);
        if (update) update({ name: value }); // Attempt NextAuth session update explicitly
        window.location.reload(); // Force hard sync for local cache clearing
     } catch(e: any) {
        toast.error(e.message, { id: mutationId });
     }
  };
  
  // Listen to hash changes in URL from Header Dropdown (e.g. #wishlist)
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (['profile', 'orders', 'wishlist', 'returns', 'recommendations'].includes(hash)) {
      setActiveTab(hash);
    }
    
    // Hash change listener for seamless single-page navigation
    const handleHashChange = () => {
      const newHash = window.location.hash.replace('#', '');
      if (['profile', 'orders', 'wishlist', 'returns', 'recommendations'].includes(newHash)) {
        setActiveTab(newHash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const { data: vault, isLoading } = useSWR('/api/account/vault', fetcher);

  if (status === "loading" || isLoading) {
    return <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--color-canvas)' }}>Accessing Vault...</div>;
  }

  // Handle returning an item (Mock UX since no backend POST API built yet)
  const handleReturnAction = (orderId: string) => {
    toast.success(`Reverse Pickup for Order ${orderId.slice(0,6)} Initiated. An executive will contact you.`, { duration: 5000 });
  };

  // Parse serialized Address Matrix (Handles new Amazon-style JSON Arrays cleanly)
  let addressList: any[] = [];
  if (vault?.profile?.address) {
    try {
      const parsed = JSON.parse(vault?.profile?.address);
      addressList = Array.isArray(parsed) ? parsed : [parsed];
    } catch(e) {}
  }

  // Network handler for destructive vault purge
  const handleDeleteAddress = async (index: number) => {
    if(!confirm("Eradicate location from Vault?")) return;
    const newAddresses = [...addressList];
    newAddresses.splice(index, 1);
    
    const mutationId = toast.loading("Updating Address Book...");
    try {
      const serializedJson = newAddresses.length > 0 ? JSON.stringify(newAddresses) : null;
      const res = await fetch('/api/account/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address: serializedJson })
      });
      if (!res.ok) throw new Error("Sync Failed");
      toast.success("Location Purged.", { id: mutationId });
      window.location.reload();
    } catch(e: any) {
      toast.error(e.message, { id: mutationId });
    }
  };

  const NavItem = ({ label, id }: { label: string, id: string }) => {
    const isActive = activeTab === id;
    return (
      <Link 
        href={`/account#${id}`}
        onClick={() => setActiveTab(id)}
        style={{
          display: 'block',
          padding: '12px 0',
          fontSize: '13px',
          color: isActive ? 'var(--color-dark)' : 'var(--color-text-secondary)',
          borderBottom: isActive ? '1px solid var(--color-dark)' : '1px solid transparent',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          cursor: 'pointer',
          textDecoration: 'none'
        }}
      >
        {label}
      </Link>
    );
  };

  return (
    <main className="mobile-p-16" style={{ minHeight: '100vh', padding: '64px 48px', maxWidth: '1400px', margin: '0 auto', background: 'var(--color-canvas)' }}>
      
      <div className="flex-adaptive" style={{ display: 'flex', gap: '96px' }}>
        
        {/* Left Nav Spine */}
        <aside style={{ flex: '0 0 220px' }}>
          <div style={{ marginBottom: '64px', textAlign: 'left' }}>
             <h1 style={{ fontSize: '28px', fontWeight: 400, letterSpacing: '0.05em', marginBottom: '12px' }}>Your Vault</h1>
             <p className="text-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '10px', lineHeight: '1.6' }}>
               Welcome back,<br/>
               <span style={{ color: 'var(--color-dark)', fontWeight: 600 }}>{vault?.profile?.name || session?.user?.name || "Client"}</span>
             </p>
          </div>
          <nav>
            <NavItem label="Your Profile" id="profile" />
            <NavItem label="Your Orders" id="orders" />
            <NavItem label="Your Wish List" id="wishlist" />
            <NavItem label="Your Recommendations" id="recommendations" />
            <NavItem label="Returns" id="returns" />
          </nav>
        </aside>

        {/* Dynamic Content Pane */}
        <section style={{ flex: 1, minHeight: '500px' }}>
          
          {activeTab === 'profile' && (
            <div style={{ animation: 'fadeIn 0.6s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid var(--color-lines)', paddingBottom: '24px', marginBottom: '48px' }}>
                <h2 className="text-lg" style={{ fontSize: '24px', letterSpacing: '0.05em' }}>Your Profile</h2>
              </div>
              
              <div className="flex-adaptive" style={{ display: 'flex', gap: '64px' }}>
                
                {/* Identity Column */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '48px' }}>
                  
                  {/* Name Block */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                       <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)' }}>Name</h3>
                       {!editingName && <button onClick={() => setEditingName(true)} style={{ background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.1em', cursor: 'pointer' }}>Edit</button>}
                    </div>
                    {editingName ? (
                       <form onSubmit={(e) => { e.preventDefault(); handleIdentityUpdate('name', (e.currentTarget as any).elements.name.value); }} style={{ display: 'flex', gap: '8px' }}>
                          <input name="name" defaultValue={vault?.profile?.name || session?.user?.name || ""} style={{ flex: 1, padding: '12px 16px', background: 'transparent', border: '1px solid var(--color-dark)', borderRadius: '0', fontSize: '14px', outline: 'none' }} autoFocus />
                          <button type="submit" style={{ padding: '0 16px', background: 'var(--color-dark)', color: 'white', border: 'none', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer' }}>Save</button>
                       </form>
                    ) : (
                       <p style={{ fontSize: '20px', letterSpacing: '0.02em', color: 'var(--color-dark)' }}>{vault?.profile?.name || session?.user?.name || "Client"}</p>
                    )}
                  </div>

                  {/* Email Block */}
                  <div>
                    <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>Email</h3>
                    <p style={{ fontSize: '14px', letterSpacing: '0.05em', color: 'var(--color-text-secondary)' }}>{session?.user?.email || ""}</p>
                  </div>

                  {/* Mobile Block */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                       <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)' }}>Mobile</h3>
                       {!editingPhone && <button onClick={() => setEditingPhone(true)} style={{ background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.1em', cursor: 'pointer' }}>{vault?.profile?.phone ? 'Edit' : 'Add'}</button>}
                    </div>
                    {editingPhone ? (
                       <form onSubmit={(e) => { e.preventDefault(); handleIdentityUpdate('phone', (e.currentTarget as any).elements.phone.value); }} style={{ display: 'flex', gap: '8px' }}>
                          <input name="phone" type="tel" defaultValue={vault?.profile?.phone || ""} style={{ flex: 1, padding: '12px 16px', background: 'transparent', border: '1px solid var(--color-dark)', borderRadius: '0', fontSize: '14px', outline: 'none' }} autoFocus placeholder="Enter mobile number" />
                          <button type="submit" style={{ padding: '0 16px', background: 'var(--color-dark)', color: 'white', border: 'none', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer' }}>Save</button>
                       </form>
                    ) : (
                       <p style={{ fontSize: '14px', letterSpacing: '0.05em', color: vault?.profile?.phone ? 'var(--color-dark)' : 'var(--color-text-secondary)' }}>
                           {vault?.profile?.phone || "No secure metric bound."}
                       </p>
                    )}
                  </div>

                </div>

                {/* Address Column */}
                <div style={{ flex: 2 }}>
                  <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)', marginBottom: '32px' }}>Addresses</h3>
                  
                  {addressList.length > 0 ? (
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                       {addressList.map((addr: any, idx: number) => (
                         <div key={idx} style={{ padding: '32px', border: '1px solid var(--color-lines)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.3s ease' }}>
                            <div>
                              <p style={{ fontWeight: 600, fontSize: '14px', letterSpacing: '0.05em', marginBottom: '8px' }}>{addr.fName} {addr.lName}</p>
                              <p className="text-secondary" style={{ fontSize: '12px', lineHeight: '1.6' }}>{addr.address1} {addr.apt ? `, ${addr.apt}` : ''}</p>
                              <p className="text-secondary" style={{ fontSize: '12px', lineHeight: '1.6' }}>{addr.city}, {addr.state} {addr.zip}</p>
                              <p className="text-secondary" style={{ fontSize: '12px', lineHeight: '1.6' }}>{addr.country}</p>
                              <p className="text-secondary" style={{ marginTop: '12px', fontSize: '12px', letterSpacing: '0.05em' }}>{addr.phone}</p>
                            </div>
                            <button onClick={() => handleDeleteAddress(idx)} style={{ color: '#d9534f', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.1em', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'opacity 0.3s' }} onMouseEnter={e => e.currentTarget.style.opacity = '0.7'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                              Delete
                            </button>
                         </div>
                       ))}
                       {addressList.length < 3 && (
                         <button onClick={() => setIsAddressModalOpen(true)} style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px', background: 'var(--color-dark)', color: 'var(--color-canvas)', border: 'none', cursor: 'pointer', transition: 'opacity 0.3s ease' }} onMouseEnter={e => e.currentTarget.style.opacity = '0.8'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                            <span style={{ textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.15em', fontWeight: 500 }}>Add Address</span>
                            <span style={{ fontSize: '16px', fontWeight: 300 }}>+</span>
                         </button>
                       )}
                     </div>
                  ) : (
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', padding: '48px 0', borderTop: '1px solid var(--color-lines)' }}>
                       <p className="text-secondary" style={{ fontSize: '12px', letterSpacing: '0.05em' }}>No saved addresses found.</p>
                       <button onClick={() => setIsAddressModalOpen(true)} style={{ display: 'inline-block', alignSelf: 'flex-start', padding: '16px 32px', background: 'var(--color-dark)', color: 'var(--color-canvas)', border: 'none', cursor: 'pointer', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.15em', transition: 'opacity 0.3s' }} onMouseEnter={e => e.currentTarget.style.opacity = '0.8'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                          + Add Address
                       </button>
                     </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div style={{ animation: 'fadeIn 0.6s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h2 className="text-lg" style={{ fontSize: '24px' }}>Order History</h2>
                {vault?.orders?.length > 0 && <span className="text-secondary" style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{vault.orders.length} Records Detected</span>}
              </div>
              
              {!vault?.orders || vault.orders.length === 0 ? (
                <p className="text-secondary">You haven't placed any orders yet. Proceed to our catalog to begin.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '32px' }}>
                  {vault.orders.map((order: any) => (
                    <div key={order.id} style={{ border: '1px solid var(--color-lines)', padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                        <div>
                           <p className="text-secondary" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Order Placed</p>
                           <p style={{ fontSize: '12px', fontWeight: 500 }}>
                              {new Date(order.created_at).toLocaleString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                           </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                           <p className="text-secondary" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Total Amount</p>
                           <p style={{ fontSize: '14px', fontWeight: 600 }}>₹{order.total_amount.toLocaleString()}</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--color-lines)' }}>
                        <div>
                           <p className="text-secondary" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Status</p>
                           <p style={{ fontSize: '12px', fontWeight: 500, color: (order.status === 'Pending Payment' || order.status === 'Failed') ? '#d9534f' : 'var(--color-dark)' }}>{order.status}</p>
                        </div>
                        {order.status === 'Delivered' && (
                           <button onClick={() => handleReturnAction(order.id)} style={{ padding: '8px 16px', border: '1px solid var(--color-dark)', borderRadius: '0', background: 'transparent', cursor: 'pointer', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', transition: 'all 0.2s', width: 'fit-content' }}>Initiate Return</button>
                        )}
                      </div>
                      
                      <p style={{ fontSize: '10px', marginBottom: '24px', letterSpacing: '0.05em', color: 'var(--color-text-secondary)' }}>REF: {order.id}</p>
                      
                      {/* Sub-item Matrix */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(0,0,0,0.02)', padding: '16px', flexGrow: 1 }}>
                        {order.items && order.items.map((it: any, idx: number) => (
                           <div key={idx} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                             <div style={{ width: '48px', aspectRatio: '3/4', position: 'relative', background: '#ececec', flexShrink: 0 }}>
                               {it.base_img && <Image src={it.base_img} alt={it.title} fill style={{ objectFit: 'cover' }} unoptimized />}
                             </div>
                             <div style={{ flex: 1, minWidth: 0 }}>
                               <p style={{ fontSize: '11px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.title}</p>
                               <p className="text-secondary" style={{ fontSize: '10px', marginTop: '2px' }}>Size: {it.size}</p>
                             </div>
                             <div style={{ flexShrink: 0 }}>
                               <p className="text-secondary" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>{it.price}</p>
                             </div>
                           </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <h2 className="text-lg" style={{ marginBottom: '32px' }}>Private Wishlist</h2>
              {!vault?.wishlist || vault.wishlist.length === 0 ? (
                <p className="text-secondary">Your wishlist is currently empty.</p>
              ) : (
                <div className="grid-4">
                  {vault.wishlist.map((item: any) => (
                    <div key={item.id}>
                      <Link href={`/catalog/${item.slug}`}>
                        <div style={{ aspectRatio: '3/4', position: 'relative', background: 'var(--color-studio)', marginBottom: '16px' }}>
                          <Image src={item.base_img} alt={item.title} fill style={{ objectFit: 'cover' }} unoptimized />
                        </div>
                      </Link>
                      <h3 style={{ fontSize: '12px', fontWeight: 500 }}>{item.title}</h3>
                      <p className="text-secondary" style={{ fontSize: '12px' }}>{item.price}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div>
              <h2 className="text-lg" style={{ marginBottom: '32px' }}>Bespoke Recommendations</h2>
              <p className="text-secondary" style={{ marginBottom: '32px', lineHeight: '1.6' }}>Curated additions to your wardrobe based on your wishlist aesthetic and viewing patterns.</p>
              
              <div className="grid-4">
                {vault?.recommendations?.map((item: any, i: number) => (
                  <div key={i}>
                    <Link href={`/catalog/${item.slug}`}>
                      <div style={{ aspectRatio: '3/4', position: 'relative', background: 'var(--color-studio)', marginBottom: '16px' }}>
                        <Image src={item.base_img} alt={item.title} fill style={{ objectFit: 'cover' }} unoptimized />
                      </div>
                    </Link>
                    <h3 style={{ fontSize: '12px', fontWeight: 500 }}>{item.title}</h3>
                    <p className="text-secondary" style={{ fontSize: '12px' }}>{item.price}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'returns' && (
            <div>
              <h2 className="text-lg" style={{ marginBottom: '32px' }}>Reverse Logistics</h2>
              <p className="text-secondary" style={{ marginBottom: '32px' }}>Track the status of your active returns and studio collections.</p>
              
              {!vault?.returns || vault.returns.length === 0 ? (
                <div style={{ border: '1px solid var(--color-lines)', padding: '48px', textAlign: 'center' }}>
                  <p className="text-secondary">No active returns in processing.</p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '400px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-lines)', textTransform: 'uppercase', fontSize: '11px' }}>
                        <th style={{ padding: '16px' }}>Return Ref</th>
                        <th style={{ padding: '16px' }}>Order Ref</th>
                        <th style={{ padding: '16px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vault.returns.map((ret: any) => (
                        <tr key={ret.id} style={{ borderBottom: '1px solid var(--color-lines)' }}>
                          <td style={{ padding: '16px' }}>#{ret.id}</td>
                          <td style={{ padding: '16px' }}>{ret.order_id.slice(0,8)}</td>
                          <td style={{ padding: '16px' }}>{ret.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </section>
      </div>

      {/* Shopify Structured Modal Layer */}
      {isAddressModalOpen && (
         <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#fcfcfc', borderRadius: '12px', width: '100%', maxWidth: '600px', padding: '32px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)', position: 'relative' }}>
               
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 600 }}>Add address</h3>
                  <button onClick={() => setIsAddressModalOpen(false)}>
                     <svg viewBox="0 0 24 24" style={{ width: '20px', height: '20px', stroke: 'var(--color-text-secondary)', strokeWidth: '2' }}>
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                     </svg>
                  </button>
               </div>

               <form onSubmit={async (e) => {
                  e.preventDefault();
                  const target = e.currentTarget as any;
                  
                  const payload = {
                     country: "India",
                     fName: target.fName.value,
                     lName: target.lName.value,
                     address1: target.address1.value,
                     apt: target.apt.value,
                     city: target.city.value,
                     state: target.state.value,
                     zip: target.zip.value,
                     phone: target.phone.value
                  };

                  const newAddresses = [payload, ...addressList].slice(0, 3);
                  const serializedJson = JSON.stringify(newAddresses);
                  const mutationId = toast.loading("Encrypting to Vault...");
                  try {
                     const res = await fetch('/api/account/profile', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phone: payload.phone, address: serializedJson })
                     });
                     if (!res.ok) throw new Error("Sync Failed");
                     toast.success("Destination Saved.", { id: mutationId });
                     setIsAddressModalOpen(false);
                     window.location.reload(); // Hard mutate local state
                  } catch(e: any) {
                     toast.error(e.message, { id: mutationId });
                  }
               }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                     
                     {/* Row 2 */}
                     <div className="flex-adaptive" style={{ display: 'flex', gap: '16px' }}>
                        <input name="fName" placeholder="First name" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} required />
                        <input name="lName" placeholder="Last name" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} required />
                     </div>

                     {/* Row 3 & 4 */}
                     <input name="address1" placeholder="Address" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} required />
                     <input name="apt" placeholder="Apartment, suite, etc. (optional)" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} />

                     {/* Row 5 */}
                     <div className="flex-adaptive" style={{ display: 'flex', gap: '16px' }}>
                        <input name="city" placeholder="City" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} required />
                        <select name="state" defaultValue={"Delhi"} style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }}>
                           <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                           <option value="Andhra Pradesh">Andhra Pradesh</option>
                           <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                           <option value="Assam">Assam</option>
                           <option value="Bihar">Bihar</option>
                           <option value="Chandigarh">Chandigarh</option>
                           <option value="Chhattisgarh">Chhattisgarh</option>
                           <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli</option>
                           <option value="Delhi">Delhi</option>
                           <option value="Goa">Goa</option>
                           <option value="Gujarat">Gujarat</option>
                           <option value="Haryana">Haryana</option>
                           <option value="Himachal Pradesh">Himachal Pradesh</option>
                           <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                           <option value="Jharkhand">Jharkhand</option>
                           <option value="Karnataka">Karnataka</option>
                           <option value="Kerala">Kerala</option>
                           <option value="Ladakh">Ladakh</option>
                           <option value="Lakshadweep">Lakshadweep</option>
                           <option value="Madhya Pradesh">Madhya Pradesh</option>
                           <option value="Maharashtra">Maharashtra</option>
                           <option value="Manipur">Manipur</option>
                           <option value="Meghalaya">Meghalaya</option>
                           <option value="Mizoram">Mizoram</option>
                           <option value="Nagaland">Nagaland</option>
                           <option value="Odisha">Odisha</option>
                           <option value="Puducherry">Puducherry</option>
                           <option value="Punjab">Punjab</option>
                           <option value="Rajasthan">Rajasthan</option>
                           <option value="Sikkim">Sikkim</option>
                           <option value="Tamil Nadu">Tamil Nadu</option>
                           <option value="Telangana">Telangana</option>
                           <option value="Tripura">Tripura</option>
                           <option value="Uttar Pradesh">Uttar Pradesh</option>
                           <option value="Uttarakhand">Uttarakhand</option>
                           <option value="West Bengal">West Bengal</option>
                        </select>
                        <input name="zip" placeholder="PIN code" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} required />
                     </div>

                     {/* Row 6 */}
                     <input name="phone" type="tel" placeholder="Phone" style={{ padding: '12px 16px', background: 'white', border: '1px solid #dcdcdc', borderRadius: '6px', fontSize: '14px', width: '100%', outline: 'none' }} required />
                     
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
                     <button type="button" onClick={() => setIsAddressModalOpen(false)} style={{ padding: '12px 24px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
                     <button type="submit" style={{ padding: '12px 24px', background: 'var(--color-dark)', color: 'white', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Save</button>
                  </div>
               </form>
            </div>
         </div>
      )}

    </main>
  );
}
