"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function ProductInteraction({ product }: { product: any }) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const { addToCart, setIsCartOpen } = useCart();
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <>
      {/* Sizes */}
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <span className="text-sm">Select Size</span>
          <button onClick={() => toast("Size guide coming soon")} className="text-sm" style={{ borderBottom: '1px solid var(--color-dark)' }}>Size Guide</button>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['XS', 'S', 'M', 'L', 'XL', 'CUSTOM'].map(size => (
            <button 
              key={size}
              onClick={() => setSelectedSize(size)}
              style={{ 
                border: '1px solid var(--color-lines)', 
                background: selectedSize === size ? 'var(--color-dark)' : 'transparent',
                color: selectedSize === size ? 'var(--color-canvas)' : 'var(--color-dark)',
                padding: '12px', 
                minWidth: '56px', 
                textAlign: 'center',
                fontSize: '11px',
                letterSpacing: '0.08em',
                transition: 'background 0.2s'
              }}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* CTAs */}
      <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
        <button 
          className="btn-primary" 
          onClick={() => {
            if (!selectedSize) return toast.error("Please select a size first");
            addToCart({ id: product.id, slug: product.slug, title: product.title, price: product.price, size: selectedSize, imgSrc: product.base_img, quantity: 1 });
            toast.success(`Added Size ${selectedSize} to Cart!`);
          }}
          style={{ flex: 1, background: 'transparent', border: '1px solid var(--color-dark)', color: 'var(--color-dark)' }}
        >
          Add To Cart
        </button>
        
        <button 
          className="btn-primary" 
          onClick={() => {
            if (!selectedSize) return toast.error("Please select a size first");
            addToCart({ id: product.id, slug: product.slug, title: product.title, price: product.price, size: selectedSize, imgSrc: product.base_img, quantity: 1 });
            
            // Override auto-open Cart Drawer and force checkout routing structurally
            setIsCartOpen(false);
            router.push(session ? "/checkout" : "/register?callbackUrl=/checkout");
          }} 
          style={{ flex: 1 }}
        >
          Buy Now
        </button>
      </div>
    </>
  );
}
