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
      {/* Sizes Section - Gaurav Gupta Style */}
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
            {['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'CUSTOM'].map(size => (
              <button 
                key={size}
                onClick={() => setSelectedSize(size)}
                style={{ 
                  background: 'transparent',
                  color: 'var(--color-dark)',
                  padding: '4px 0', 
                  fontSize: '13px',
                  letterSpacing: '0.05em',
                  borderBottom: selectedSize === size ? '1px solid var(--color-dark)' : '1px solid transparent',
                  transition: 'border-color 0.2s'
                }}
              >
                {size}
              </button>
            ))}
          </div>
          <button onClick={() => toast("Size guide coming soon")} className="text-secondary" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', borderBottom: '1px solid var(--color-text-secondary)', paddingBottom: '2px', whiteSpace: 'nowrap', marginLeft: '16px' }}>SIZE GUIDE</button>
        </div>
        
        <div style={{ marginTop: '24px', marginBottom: '32px' }}>
            <span style={{ fontSize: '12px', letterSpacing: '0.05em', display: 'block', marginBottom: '12px', textTransform: 'uppercase' }}>COLOR - antique gold</span>
            <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#D4AF37' }}></div>
        </div>

        {/* Dynamic Description Placed Structurally Below Color Block */}
        <div style={{ marginBottom: '40px' }}>
          <p className="text-secondary" style={{ lineHeight: '1.6', fontSize: '13px' }}>
            {product.description || "Antique gold net lehenga adorned with floral embroidery in layered gold tones, enriched with pearls and mixed stones. Finished with a richly embellished blouse and a scalloped veil."}
          </p>
          <p className="text-secondary" style={{ marginTop: '12px', fontSize: '13px' }}>Model Height: 5'8"</p>
        </div>
      </div>

      {/* Static CTAs - No Sticky Footer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '48px' }}>
        <button 
          className="btn-primary" 
          onClick={() => {
            if (!selectedSize) return toast.error("Please select a size first");
            addToCart({ id: product.id, slug: product.slug, title: product.title, price: product.price, size: selectedSize, imgSrc: product.base_img, quantity: 1 });
            
            setIsCartOpen(false);
            router.push(session ? "/checkout" : "/register?callbackUrl=/checkout");
          }} 
          style={{ padding: '20px', letterSpacing: '0.2em' }}
        >
          BUY NOW
        </button>
        <button 
          className="btn-primary" 
          onClick={() => {
            if (!selectedSize) return toast.error("Please select a size first");
            addToCart({ id: product.id, slug: product.slug, title: product.title, price: product.price, size: selectedSize, imgSrc: product.base_img, quantity: 1 });
            toast.success(`Added Size ${selectedSize} to Cart!`);
          }}
          style={{ background: 'transparent', border: '1px solid var(--color-dark)', color: 'var(--color-dark)', padding: '20px', letterSpacing: '0.2em' }}
        >
          ADD TO CART
        </button>
      </div>
    </>
  );
}
