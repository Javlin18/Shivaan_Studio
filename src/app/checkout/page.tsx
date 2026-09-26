"use client";

import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { useCart } from "@/context/CartContext";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { useState } from "react";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const router = useRouter();
  const { data: session } = useSession();
  const { data: vault } = useSWR(session ? '/api/account/vault' : null, fetcher);
  
  // Controlled Form States
  const [email, setEmail] = useState("");
  const [fName, setFName] = useState("");
  const [lName, setLName] = useState("");
  const [address, setAddress] = useState("");
  const [apt, setApt] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [phone, setPhone] = useState("");
  
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number | null>(null);
  const [saveToVault, setSaveToVault] = useState<boolean>(false);
  const [referralCode, setReferralCode] = useState("");
  
  let savedAddresses: any[] = [];
  if (vault?.profile?.address) {
    try { 
      const parsed = JSON.parse(vault.profile.address);
      if (Array.isArray(parsed)) {
        savedAddresses = parsed;
      } else {
        savedAddresses = [parsed]; // Upcast legacy single matrix
      }
    } catch(e) {}
  }

  const handleBoxSelect = (addr: any, idx: number) => {
    setSelectedAddressIndex(idx);
    if (session?.user?.email) setEmail(session.user.email);
    setFName(addr.fName || "");
    setLName(addr.lName || "");
    setAddress(addr.address1 || "");
    setApt(addr.apt || "");
    setCity(addr.city || "");
    setState(addr.state || "");
    setZip(addr.zip || "");
    setPhone(addr.phone || "");
    toast.success("Destination mapped successfully.");
  };

  const formatPrice = (num: number) => `INR ${num.toLocaleString('en-IN')}`;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }
    
    // Transmit secure payload to backend order engine
    toast.loading("Processing Secure Data...");
    try {
       const res = await fetch('/api/checkout', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
            cartItems, 
            cartTotal, 
            saveAddress: saveToVault,
            referralCode,
            addressObj: { fName, lName, address1: address, apt, city, state, zip, phone }
         })
       });
       const data = await res.json();
       
       console.log("Razorpay keyId being used:", data.keyId); // 👈 Added diagnostic log
       
       toast.dismiss();
       
       if (res.ok) {
         
         const options = {
            key: data.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
            amount: data.amount, 
            currency: "INR",
            name: "Shivaan Luxury Framework",
            description: "Couture Transaction",
            order_id: data.razorpayOrderId, 
            handler: async function (response: any) {
                toast.loading("Verifying Cryptographic Signatures...");
                const verifyRes = await fetch('/api/payment/verify', {
                   method: 'POST',
                   headers: { 'Content-Type': 'application/json' },
                   body: JSON.stringify({
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_signature: response.razorpay_signature,
                      internal_order_id: data.orderId 
                   })
                });
                
                toast.dismiss();
                if(verifyRes.ok) {
                   toast.success("Order Placed Successfully!");
                   clearCart();         // Securely wipe memory arrays
                   router.push('/account#orders'); 
                } else {
                   toast.error("Signature Validation Failed. Order aborted.");
                }
            },
            prefill: {
                name: `${fName} ${lName}`,
                email: email,
                contact: phone
            },
            theme: {
                color: "#373330" // Strict dark couture theme mapping
            }
         };

         const rzp = new (window as any).Razorpay(options);
         
         rzp.on('payment.failed', function (response: any){
             toast.error("Payment sequence failed or cancelled.");
         });
         
         rzp.open();
         
       } else {
         toast.error(data.details || data.error || "Checkout Interrupted");
       }
    } catch(e) {
       toast.dismiss();
       toast.error("Network encryption failure. Please try again.");
    }
  };

  return (
    <>
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
    <main style={{ minHeight: '80vh', display: 'flex', justifyContent: 'center', background: 'var(--color-canvas)' }} className="mobile-p-16">
      <div className="flex-adaptive" style={{ width: '100%', maxWidth: '1200px', padding: '64px 32px', gap: '64px' }}>
        
        {/* Left Col - Forms */}
        <div style={{ flex: 1.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
            <h1 className="text-lg">Checkout</h1>
          </div>
          
          {savedAddresses.length > 0 && (
            <div style={{ marginBottom: '48px' }}>
              <h2 className="text-base" style={{ fontSize: '14px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '8px', marginBottom: '16px' }}>Your Saved Vault Addresses</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                {savedAddresses.map((addr, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleBoxSelect(addr, idx)}
                    style={{
                      padding: '24px',
                      border: selectedAddressIndex === idx ? '2px solid var(--color-dark)' : '1px solid var(--color-lines)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      background: selectedAddressIndex === idx ? 'rgba(0,0,0,0.02)' : 'transparent',
                      transition: 'all 0.2s',
                    }}
                  >
                    <p className="text-base" style={{ fontSize: '12px', marginBottom: '8px', letterSpacing: '0.15em' }}>{addr.fName} {addr.lName}</p>
                    <p className="text-secondary" style={{ fontSize: '12px', lineHeight: '1.6' }}>
                      {addr.address1} {addr.apt ? `, ${addr.apt}` : ''}<br />
                      {addr.city}, {addr.state} {addr.zip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Contact */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 className="text-base" style={{ fontSize: '14px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '8px' }}>Contact Information</h2>
              <input required type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent' }} />
            </section>
            
            {/* Shipping */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 className="text-base" style={{ fontSize: '14px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '8px' }}>Shipping Address</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '16px' }}>
                <input required type="text" placeholder="First Name" value={fName} onChange={e => setFName(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
                <input required type="text" placeholder="Last Name" value={lName} onChange={e => setLName(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
              </div>
              <input required type="text" placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent' }} />
              <input type="text" placeholder="Apartment, suite, etc. (optional)" value={apt} onChange={e => setApt(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent' }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '16px' }}>
                <input required type="text" placeholder="City" value={city} onChange={e => setCity(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
                <input required type="text" placeholder="State" value={state} onChange={e => setState(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
                <input required type="text" placeholder="PIN Code" value={zip} onChange={e => setZip(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
              </div>
              <input required type="tel" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent' }} />
            </section>

            {/* Save Address Checkbox */}
            {session && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 0', borderTop: '1px solid var(--color-lines)' }}>
                <input type="checkbox" id="saveVault" checked={saveToVault} onChange={(e) => setSaveToVault(e.target.checked)} style={{ accentColor: 'var(--color-dark)', width: '18px', height: '18px' }} />
                <label htmlFor="saveVault" className="text-secondary" style={{ cursor: 'pointer', fontSize: '12px' }}>Save this newly entered address strictly to my Secure Vault Array for future rapid checkouts</label>
              </div>
            )}
            
            {/* Attribution Matrix */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '24px 0', borderTop: '1px solid var(--color-lines)', borderBottom: '1px solid var(--color-lines)' }}>
              <h2 className="text-base" style={{ fontSize: '14px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '8px' }}>Referral Authority (Optional)</h2>
              <input type="text" placeholder="Enter Influencer or Ambassdor Code" value={referralCode} onChange={e => setReferralCode(e.target.value.toUpperCase())} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', textTransform: 'uppercase', letterSpacing: '0.15em' }} />
            </section>
            
            {/* Payment Mode */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <h2 className="text-base" style={{ fontSize: '14px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '8px' }}>Payment</h2>
               <div style={{ padding: '16px', border: '1px solid var(--color-dark)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input type="radio" checked readOnly style={{ accentColor: 'var(--color-dark)' }} />
                  <span className="text-sm">Razorpay Secure Standard Web Checkout</span>
               </div>
            </section>

            <button type="submit" className="btn-primary" style={{ padding: '16px', fontSize: '13px' }}>Pay Now</button>
          </form>
        </div>

        {/* Right Col - Order Summary */}
        <aside style={{ flex: 1, background: 'var(--color-studio)', padding: '32px', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <h2 className="text-base">Order Summary</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '400px', overflowY: 'auto' }}>
            {cartItems.map((item) => (
              <div key={`${item.id}-${item.size}`} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '60px', aspectRatio: '3/4', position: 'relative', background: '#e0e0e0' }}>
                  {item.imgSrc && <Image src={item.imgSrc} alt={item.title} fill style={{ objectFit: 'cover' }} unoptimized />}
                  <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--color-dark)', color: 'var(--color-canvas)', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                    {item.quantity}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <p className="text-base" style={{ fontSize: '10px' }}>{item.title}</p>
                  <p className="text-secondary" style={{ fontSize: '10px', marginTop: '2px' }}>{item.size}</p>
                </div>
                <div>
                  <span className="text-secondary" style={{ fontSize: '11px' }}>{item.price}</span>
                </div>
              </div>
            ))}
          </div>
          
          <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-secondary">Subtotal</span>
                <span className="text-secondary">{formatPrice(cartTotal)}</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-secondary">Shipping</span>
                <span className="text-secondary">Complimentary</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', borderTop: '1px solid var(--color-lines)', paddingTop: '16px' }}>
                <span className="text-base">Total</span>
                <span className="text-base" style={{ fontSize: '16px' }}>{formatPrice(cartTotal)}</span>
             </div>
          </div>
          
        </aside>

      </div>
    </main>
    </>
  );
}
