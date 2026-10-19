"use client";

import Image from "next/image";
import Link from "next/link";
import WishlistButton from "./WishlistButton";

interface ProductCardProps {
  id: string;
  slug: string;
  title: string;
  price: string;
  imgSrc?: string;
}

export default function ProductCard({ id, slug, title, price, imgSrc }: ProductCardProps) {
  return (
    <Link href={`/catalog/${slug}`} style={{ display: 'block', position: 'relative' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, position: 'relative' }}>
        
        {/* Image Frame */}
        <div style={{ 
          background: 'var(--color-studio)', 
          width: '100%', 
          aspectRatio: '2/3', 
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '8px'
        }}>
          {imgSrc && imgSrc.trim() !== '' ? (
            <Image 
              src={imgSrc} 
              alt={title} 
              fill 
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              loading="lazy"
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mute)' }}>
              <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>No Image</span>
            </div>
          )}
        </div>

        {/* Floating Heart Icon Button */}
        <WishlistButton productId={id} top="16px" right="16px" />

        {/* GG Style Details Block */}
        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px 12px 24px 12px', background: 'var(--color-canvas)' }}>
          <h4 style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 400, lineHeight: 1.4 }}>{title}</h4>
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '11px', letterSpacing: '0.05em' }}>{price}</span>
        </div>
      </div>
    </Link>
  );
}
