"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import { useEffect } from 'react';

export default function CartDrawer() {
  const pathname = usePathname();
  const { cartItems, isCartOpen, setIsCartOpen, cartTotal, removeFromCart, updateQuantity } = useCart();
  const { data: session } = useSession();

  if (pathname?.startsWith('/admin')) return null;

  // Scroll Lock mechanism to prevent background from moving and breaking the viewport backdrop
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isCartOpen]);

  const formatPrice = (num: number) => `INR ${num.toLocaleString('en-IN')}`;

  return (
    <>
      {/* Animated Backdrop with Inset Locking */}
      <div 
        onClick={() => setIsCartOpen(false)} 
        style={{ 
          position: 'fixed', inset: 0, 
          background: 'rgba(0,0,0,0.5)', zIndex: 900, backdropFilter: 'blur(4px)',
          opacity: isCartOpen ? 1 : 0,
          pointerEvents: isCartOpen ? 'auto' : 'none',
          transition: 'opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        }} 
      />
      {/* Animated Drawer Slider */}
      <div 
        className="cart-drawer"
        style={{ 
          position: 'fixed', top: 0, bottom: 0, right: 0, width: '400px', maxWidth: '100vw', 
          background: 'var(--color-canvas)', zIndex: 1000, display: 'flex', flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
          transform: isCartOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          overflowY: 'hidden'
        }}
      >
        <div style={{ padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-lines)' }}>
          <h2 className="text-base" style={{ fontSize: '13px' }}>Your Bag ({cartItems.length})</h2>
          <button onClick={() => setIsCartOpen(false)} style={{ fontSize: '24px', fontWeight: 300 }}>&times;</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {cartItems.length === 0 ? (
            <p className="text-secondary" style={{ textAlign: 'center', marginTop: '48px' }}>Your bag is currently empty.</p>
          ) : (
            cartItems.map((item) => (
              <div key={`${item.id}-${item.size}`} style={{ display: 'flex', gap: '16px', position: 'relative' }}>
                <Link href={`/catalog/${item.slug}`} onClick={() => setIsCartOpen(false)} style={{ display: 'block', width: '80px', flexShrink: 0, aspectRatio: '3/4', position: 'relative', background: 'var(--color-studio)', cursor: 'pointer' }}>
                  {item.imgSrc && <Image src={item.imgSrc} alt={item.title} fill style={{ objectFit: 'cover' }} unoptimized />}
                </Link>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <Link href={`/catalog/${item.slug}`} onClick={() => setIsCartOpen(false)} style={{ textDecoration: 'none', color: 'inherit', display: 'inline-block', marginBottom: '4px' }}>
                      <h4 className="text-base" style={{ fontSize: '11px', cursor: 'pointer', transition: 'opacity 0.3s' }} onMouseEnter={e => e.currentTarget.style.opacity = '0.7'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>{item.title}</h4>
                    </Link>
                    <p className="text-secondary" style={{ fontSize: '11px' }}>Size: {item.size}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-lines)', borderRadius: '24px', padding: '2px 8px' }}>
                        <button onClick={() => { if(item.quantity > 1) updateQuantity(item.id, item.size, item.quantity - 1) }} style={{ padding: '0 4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--color-dark)', opacity: item.quantity <= 1 ? 0.3 : 1 }}>-</button>
                        <span style={{ fontSize: '11px', margin: '0 8px', minWidth: '16px', textAlign: 'center' }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)} style={{ padding: '0 4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--color-dark)' }}>+</button>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <span className="text-base" style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{item.price}</span>
                    <button onClick={() => removeFromCart(item.id, item.size)} className="text-secondary" style={{ borderBottom: '1px solid var(--color-lines)', fontSize: '10px' }}>Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div style={{ padding: '32px', borderTop: '1px solid var(--color-lines)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <span className="text-base">Subtotal</span>
              <span className="text-base">{formatPrice(cartTotal)}</span>
            </div>
            <Link onClick={() => setIsCartOpen(false)} href={session ? "/checkout" : "/register?callbackUrl=/checkout"} className="btn-primary">Checkout Now</Link>
          </div>
        )}
      </div>
    </>
  );
}
