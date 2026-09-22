"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";

interface ProductCardProps {
  id: string;
  slug: string;
  title: string;
  price: string;
  imgSrc: string;
}

export default function ProductCard({ id, slug, title, price, imgSrc }: ProductCardProps) {
  const [isWished, setIsWished] = useState(false);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault(); // Stop click from bubbling up to Link
    const mutationId = toast.loading("Accessing Vault...");
    try {
      let response;
      if (isWished) {
        response = await fetch(`/api/wishlist?productId=${id}`, { method: 'DELETE' });
      } else {
        response = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: id })
        });
      }
      
      if (!response.ok) {
         const errData = await response.json().catch(() => null);
         throw new Error(errData?.error || "Must securely login to save Couture items.");
      }
      
      setIsWished(!isWished);
      toast.success(isWished ? "Removed from Vault." : "Couture saved securely.", { id: mutationId });
    } catch(err: any) {
      toast.error(err.message, { id: mutationId });
    }
  };

  return (
    <Link href={`/catalog/${slug}`} style={{ display: 'block', position: 'relative' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
        
        {/* Image Frame */}
        <div style={{ 
          background: 'var(--color-studio)', 
          width: '100%', 
          aspectRatio: '3/4', 
          position: 'relative',
          overflow: 'hidden'
        }}>
          <Image 
            src={imgSrc} 
            alt={title} 
            fill 
            style={{ objectFit: 'cover' }}
          />
        </div>

        {/* Floating Heart Icon Button */}
        <button 
           onClick={handleWishlist}
           style={{
             position: 'absolute',
             top: '16px',
             right: '16px',
             zIndex: 10,
             background: 'var(--color-canvas)',
             width: '32px',
             height: '32px',
             borderRadius: '50%',
             display: 'flex',
             alignItems: 'center',
             justifyContent: 'center',
             boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
           }}
        >
          <svg viewBox="0 0 24 24" style={{ width: '16px', height: '16px', stroke: 'var(--color-dark)', strokeWidth: '1.5', fill: isWished ? 'var(--color-dark)' : 'none' }}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>

        {/* Details */}
        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <h4 className="text-base" style={{ fontSize: '12px' }}>{title}</h4>
          <span className="text-secondary">{price}</span>
        </div>
      </div>
    </Link>
  );
}
