"use client";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { useCart } from "@/context/CartContext";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { useState, useEffect } from "react";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart, updateQuantity, removeFromCart } = useCart();
  const router = useRouter();
  const { data: session } = useSession();
  const vault = useQuery(api.user.getVault, session?.user?.email ? { email: session.user.email } : "skip");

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
  const [isProcessing, setIsProcessing] = useState(false);

  // Auto-populate email and phone from active logged-in session and secure vault
  useEffect(() => {
    if (session?.user?.email && !email) {
      const userEmail = session.user.email;
      setTimeout(() => setEmail(userEmail), 0);
    }
    if (vault?.profile?.phone && !phone) {
      const userPhone = vault.profile.phone;
      setTimeout(() => setPhone(userPhone), 0);
    }
  }, [session?.user?.email, email, vault?.profile?.phone, phone]);

  // Auto-fetch City & State from PIN Code dynamically
  useEffect(() => {
    if (zip.length === 6 && /^\d+$/.test(zip)) {
      fetch(`https://api.postalpincode.in/pincode/${zip}`)
        .then(res => res.json())
        .then(data => {
          if (data && data[0] && data[0].Status === "Success") {
            const postOffice = data[0].PostOffice[0];
            setCity(postOffice.District || postOffice.Block || "");
            setState(postOffice.State || "");
          }
        })
        .catch(err => console.error("PIN code lookup failed:", err));
    }
  }, [zip, city, state]);

  let savedAddresses: any[] = [];
  if (vault?.profile?.address) {
    try {
      const parsed = JSON.parse(vault.profile.address);
      if (Array.isArray(parsed)) {
        savedAddresses = parsed;
      } else {
        savedAddresses = [parsed]; // Upcast legacy single matrix
      }
    } catch (e) { }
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
    if (isProcessing) return;
    if (cartItems.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }

    setIsProcessing(true);
    // Transmit secure payload to backend order engine
    toast.loading("Processing Secure Data...");
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(10000),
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
          name: "Shivaan Studio",
          description: "Clothing",
          order_id: data.razorpayOrderId,
          handler: async function (response: any) {
            toast.loading("Verifying Cryptographic Signatures...");
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: AbortSignal.timeout(10000),
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                internal_order_id: data.orderId
              })
            });

            toast.dismiss();
            if (verifyRes.ok) {
              toast.success("Order Placed Successfully!");
              clearCart();         // Securely wipe memory arrays
              router.push('/account#orders');
            } else {
              toast.error("Signature Validation Failed. Order aborted.");
              setIsProcessing(false);
            }
          },
          prefill: {
            name: `${fName} ${lName}`,
            email: email,
            contact: phone
          },
          theme: {
            color: "#373330" // Strict dark couture theme mapping
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);

        rzp.on('payment.failed', function (response: any) {
          toast.error("Payment sequence failed or cancelled.");
        });

        rzp.open();

      } else {
        toast.error(data.details || data.error || "Checkout Interrupted");
        setIsProcessing(false);
      }
    } catch (e) {
      toast.dismiss();
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <main style={{ minHeight: '80vh', display: 'flex', justifyContent: 'center', background: 'var(--color-canvas)' }} className="mobile-p-16">
        <form onSubmit={handlePlaceOrder} className="flex-adaptive" style={{ width: '100%', maxWidth: '1200px', padding: '64px 32px', gap: '64px', display: 'flex' }}>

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

            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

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
                  <input required type="text" placeholder="PIN Code" value={zip} onChange={e => setZip(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
                  <input required type="text" placeholder="City" value={city} onChange={e => setCity(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
                  <input required type="text" placeholder="State" value={state} onChange={e => setState(e.target.value)} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', minWidth: 0 }} />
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
            </div>
          </div>

          {/* Right Col - Order Summary & Actions */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>

            <aside style={{ background: 'var(--color-studio)', padding: '32px', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h2 className="text-base" style={{ fontSize: '13px', letterSpacing: '0.1em' }}>ORDER SUMMARY</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '400px', overflowY: 'auto' }}>
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color || 'base'}`} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '60px', flexShrink: 0, aspectRatio: '3/4', position: 'relative', background: '#e0e0e0', overflow: 'hidden' }}>
                      <img
                        src={item.imgSrc || (item as any).imgsrc || (item as any).image || (item as any).base_img || (item as any).img_url || '/shivaanjustlogo.png'}
                        alt={item.title || 'Product'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/shivaanjustlogo.png'; }}
                      />
                      <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--color-dark)', color: 'var(--color-canvas)', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                        {item.quantity}
                      </span>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <p className="text-base" style={{ fontSize: '11px', textTransform: 'uppercase' }}>{item.title}</p>
                      <p className="text-secondary" style={{ fontSize: '10px', textTransform: 'uppercase' }}>SIZE: {item.size} {item.color ? `| ${item.color}` : ''}</p>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-lines)', borderRadius: '24px', padding: '2px 8px', width: 'fit-content', marginTop: '4px' }}>
                        <button type="button" onClick={() => { if (item.quantity > 1) updateQuantity(item.id, item.size, item.quantity - 1, item.color) }} style={{ padding: '0 4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--color-dark)', opacity: item.quantity <= 1 ? 0.3 : 1 }}>-</button>
                        <span style={{ fontSize: '11px', margin: '0 8px', minWidth: '16px', textAlign: 'center' }}>{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, item.size, item.quantity + 1, item.color)} style={{ padding: '0 4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--color-dark)' }}>+</button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                      <span className="text-secondary" style={{ fontSize: '11px' }}>{item.price}</span>
                      <button type="button" onClick={() => removeFromCart(item.id, item.size, item.color)} style={{ background: 'transparent', border: 'none', color: '#e74c3c', fontSize: '9px', letterSpacing: '0.1em', cursor: 'pointer', textTransform: 'uppercase' }}>REMOVE</button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-secondary" style={{ fontSize: '13px' }}>Subtotal</span>
                  <span className="text-secondary" style={{ fontSize: '13px' }}>{formatPrice(cartTotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-secondary" style={{ fontSize: '13px' }}>Shipping</span>
                  <span className="text-secondary" style={{ fontSize: '13px' }}>Complimentary</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '16px' }}>
                  <span className="text-base" style={{ fontSize: '14px', letterSpacing: '0.1em' }}>TOTAL</span>
                  <span className="text-base" style={{ fontSize: '16px' }}>{formatPrice(cartTotal)}</span>
                </div>
              </div>
            </aside>

            {/* Right Column Appended CTA & Tools */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <h2 className="text-base" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Referral Code (optional)</h2>
              <input type="text" placeholder="Enter influencer or ambassador code" value={referralCode} onChange={e => setReferralCode(e.target.value.toUpperCase())} style={{ padding: '12px', border: '1px solid var(--color-lines)', background: 'transparent', width: '100%' }} />
            </section>

            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <h2 className="text-base" style={{ fontSize: '11px', letterSpacing: '0.1em' }}>PAYMENT</h2>
              <div style={{ padding: '16px', border: '1px solid var(--color-lines)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input type="radio" checked readOnly style={{ accentColor: 'var(--color-dark)' }} />
                <span className="text-sm" style={{ fontSize: '10px', letterSpacing: '0.1em' }}>RAZORPAY SECURE: CARDS, UPI, NETBANKING & WALLETS</span>
              </div>
            </section>

            <button type="submit" disabled={isProcessing} className="btn-primary" style={{ padding: '20px', fontSize: '13px', letterSpacing: '0.15em', marginTop: '16px', width: '100%', opacity: isProcessing ? 0.7 : 1 }}>{isProcessing ? "PROCESSING SECURELY..." : "PAY NOW"}</button>
          </div>

        </form>
      </main>
    </>
  );
}
