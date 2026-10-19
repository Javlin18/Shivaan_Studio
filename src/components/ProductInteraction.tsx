"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import SizeGuideDrawer from "./SizeGuideDrawer";

export interface ProductColor {
  name: string;
  hex?: string;
  img_url?: string;
  price_string?: string;
  mediaUrls?: string[];
  [key: string]: any;
}

export interface ProductDetail {
  id: string;
  slug: string;
  title: string;
  price: string;
  description?: string;
  sizes?: string[];
  base_img: string;
  colors?: ProductColor[] | string;
  [key: string]: any;
}

export default function ProductInteraction({ 
  product, 
  activeColor, 
  colors = [] 
}: { 
  product: ProductDetail; 
  activeColor?: ProductColor | null; 
  colors?: ProductColor[]; 
}) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const { addToCart, setIsCartOpen } = useCart();
  const router = useRouter();
  const { data: session } = useSession();
  const pathname = usePathname();

  return (
    <>
      {/* Colors Section - Placed Above Sizes */}
      {colors && colors.length > 0 && (
         <div style={{ marginBottom: '32px' }}>
             <span style={{ fontSize: '12px', letterSpacing: '0.05em', display: 'block', marginBottom: '12px', textTransform: 'uppercase' }}>COLOUR VARIATIONS</span>
              <div style={{ display: 'flex', gap: '12px' }}>
                {colors.map((c: ProductColor, i: number) => {
                   const isSelected = activeColor ? activeColor.name === c.name : i === 0;
                   return (
                      <button 
                        key={i}
                        onClick={() => {
                           if (c.linkedProductSlug) {
                              router.push(`/catalog/${c.linkedProductSlug}`);
                           } else {
                              router.push(`${pathname}?color=${encodeURIComponent(c.name)}`, { scroll: false });
                           }
                        }}
                        style={{ 
                           width: '24px', 
                           height: '24px', 
                           borderRadius: '50%', 
                           backgroundColor: c.hex,
                           border: isSelected ? '1px solid var(--color-ink)' : '1px solid transparent',
                           boxShadow: isSelected ? '0 0 0 2px var(--color-canvas)' : 'none',
                           outline: isSelected ? '1px solid var(--color-ink)' : 'none',
                           transition: 'all 0.2s',
                           padding: 0,
                           cursor: 'pointer'
                        }} 
                        title={c.name}
                      />
                   );
                })}
             </div>
         </div>
      )}

      {/* Sizes Section - Clearly Defined Tactile Grid */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '12px', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 500 }}>SELECT SIZE</span>
          <button onClick={() => setIsSizeGuideOpen(true)} className="text-secondary" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', borderBottom: '1px solid var(--color-text-secondary)', paddingBottom: '2px', whiteSpace: 'nowrap' }}>SIZE GUIDE</button>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'CUSTOM'].map(size => {
            if (size === 'CUSTOM') {
              const msg = encodeURIComponent(`Hi, I would like to customise: ${product?.title || 'a piece'}`);
              return (
                <a 
                  key={size}
                  href={`https://wa.me/919999999999?text=${msg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ 
                    background: 'transparent',
                    color: 'var(--color-dark)',
                    padding: '12px 18px', 
                    fontSize: '11px',
                    fontWeight: 500,
                    letterSpacing: '0.05em',
                    border: '1px solid var(--color-lines)',
                    transition: 'border-color 0.2s',
                    minWidth: '54px',
                    textAlign: 'center',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {size}
                </a>
              );
            }

            return (
              <button 
                key={size}
                onClick={() => setSelectedSize(size)}
                style={{ 
                  background: selectedSize === size ? 'var(--color-dark)' : 'transparent',
                  color: selectedSize === size ? 'var(--color-canvas)' : 'var(--color-dark)',
                  padding: '12px 18px', 
                  fontSize: '11px',
                  fontWeight: 500,
                  letterSpacing: '0.05em',
                  border: '1px solid',
                  borderColor: selectedSize === size ? 'var(--color-dark)' : 'var(--color-lines)',
                  transition: 'all 0.2s',
                  minWidth: '54px',
                  textAlign: 'center'
                }}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

        {/* Dynamic Description Placed Structurally Below Color Block */}
        <div style={{ marginBottom: '40px' }}>
          <p className="text-secondary" style={{ lineHeight: '1.6', fontSize: '13px' }}>
            {product.description || "Antique gold net lehenga adorned with floral embroidery in layered gold tones, enriched with pearls and mixed stones. Finished with a richly embellished blouse and a scalloped veil."}
          </p>
          <p className="text-secondary" style={{ marginTop: '12px', fontSize: '13px' }}>Model Height: 6&apos;3&quot;</p>
        </div>
      {/* Static CTAs - No Sticky Footer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '48px' }}>
        <button 
          className="btn-primary" 
          onClick={() => {
            if (!selectedSize) return toast.error("Please select a size first");
            
            const finalPrice = activeColor && activeColor.price_string ? activeColor.price_string : product.price;
            const finalImg = activeColor && activeColor.mediaUrls?.[0] ? activeColor.mediaUrls[0] : product.base_img;
            const finalColor = activeColor ? activeColor.name : (colors && colors[0] ? colors[0].name : undefined);
            
            addToCart({ id: product.id, slug: product.slug, title: product.title, price: finalPrice, size: selectedSize, color: finalColor, imgSrc: finalImg, quantity: 1 }, true);
            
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
            
            const finalPrice = activeColor && activeColor.price_string ? activeColor.price_string : product.price;
            const finalImg = activeColor && activeColor.mediaUrls?.[0] ? activeColor.mediaUrls[0] : product.base_img;
            const finalColor = activeColor ? activeColor.name : (colors && colors[0] ? colors[0].name : undefined);
            
            addToCart({ id: product.id, slug: product.slug, title: product.title, price: finalPrice, size: selectedSize, color: finalColor, imgSrc: finalImg, quantity: 1 });
            toast.success(`Added Size ${selectedSize} to Cart!`);
          }}
          style={{ background: 'transparent', border: '1px solid var(--color-dark)', color: 'var(--color-dark)', padding: '20px', letterSpacing: '0.2em' }}
        >
          ADD TO CART
        </button>
      </div>

      <SizeGuideDrawer isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </>
  );
}
