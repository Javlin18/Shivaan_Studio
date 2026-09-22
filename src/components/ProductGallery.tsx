"use client";
import { useState } from 'react';
import Image from 'next/image';

export default function ProductGallery({ images }: { images: string[] }) {
  const [activeImg, setActiveImg] = useState(images[0]);

  return (
    <div style={{ flex: 1.2, display: 'flex', gap: '24px', height: 'fit-content' }}>
      
      {/* Thumbnail Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100px', flexShrink: 0 }}>
        {images.map((img, i) => (
          <button 
            key={i} 
            onClick={() => setActiveImg(img)} 
            style={{ 
              width: '100%', 
              aspectRatio: '3/4', 
              position: 'relative', 
              cursor: 'pointer', 
              border: activeImg === img ? '2px solid var(--color-dark)' : '1px solid transparent', 
              transition: 'opacity 0.2s ease',
              opacity: activeImg === img ? 1 : 0.6,
              overflow: 'hidden' 
            }}
          >
            <Image src={img} alt={`Gallery Thumbnail ${i}`} fill style={{ objectFit: 'cover', objectPosition: 'top' }} />
          </button>
        ))}
      </div>

      {/* Main Massive Image */}
      <div style={{ flex: 1, position: 'relative', aspectRatio: '3/4', background: 'var(--color-studio)', overflow: 'hidden' }}>
        <Image key={activeImg} src={activeImg} alt="Primary Showcase" fill style={{ objectFit: 'cover', objectPosition: 'top' }} priority />
      </div>

    </div>
  );
}
