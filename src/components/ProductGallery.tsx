"use client";
import { useState, useRef } from 'react';
import Image from 'next/image';

export default function ProductGallery({ images }: { images: string[] }) {
  const [activeImg, setActiveImg] = useState(images[0]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const slide = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth;
      scrollRef.current.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="product-mobile-wrapper" style={{ flex: 1.2, display: 'flex', gap: '24px', height: 'fit-content', position: 'relative' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 900px) {
          .product-mobile-wrapper {
            margin-top: -24px !important;
            margin-left: -16px !important;
            margin-right: -16px !important;
            width: 100vw !important;
          }
          .product-mobile-track {
            display: flex !important;
            flex-direction: row !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scroll-snap-type: x mandatory !important;
            scrollbar-width: none !important;
            width: 100vw !important;
          }
          .product-mobile-track::-webkit-scrollbar { display: none !important; }
          .product-mobile-slide {
            flex: 0 0 100vw !important;
            scroll-snap-align: center !important;
            position: relative;
          }
          .product-mobile-dots {
            flex-direction: row !important;
          }
        }
      `}} />
      
      {/* Desktop Thumbnail Bar */}
      {images.length > 0 && (
        <div className="mobile-hide-thumbnails" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100px', flexShrink: 0 }}>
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
              {img && img.trim() !== '' && (
                 <Image src={img} alt={`Gallery Thumbnail ${i}`} fill style={{ objectFit: 'cover', objectPosition: 'top' }} />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main Massive Image (Desktop Single View) / Mobile Swipe Gallery */}
      <div ref={scrollRef} className="product-mobile-track" style={{ flex: 1, position: 'relative', aspectRatio: '3/4', background: 'var(--color-studio)', overflow: 'hidden' }}>
        
        {images.length === 0 ? (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mute)' }}>
            <span style={{ fontSize: '11px', letterSpacing: '0.1em' }}>NO IMAGE AVAILABLE</span>
          </div>
        ) : (
          <>
            {/* Desktop Engine ONLY shows active image */}
            <div className="mobile-hide-thumbnails" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                {activeImg && activeImg.trim() !== '' && (
                   <Image key={activeImg} src={activeImg} alt="Primary Showcase" fill style={{ objectFit: 'cover', objectPosition: 'top' }} />
                )}
            </div>

            {/* Mobile Engine explicitly maps ALL images inside the scroll-snap framework */}
            {images.map((img, idx) => (
               <div key={idx} className="mobile-only product-mobile-slide" style={{ position: 'relative', width: '100%', height: '100%', flexShrink: 0 }}>
                  {img && img.trim() !== '' && (
                     <Image src={img} alt={`Mobile Swipe Image ${idx}`} fill style={{ objectFit: 'cover', objectPosition: 'top' }} />
                  )}
               </div>
            ))}
          </>
        )}



        {/* Gallery Pagination Dots */}
        <div className="mobile-only product-mobile-dots" style={{ position: 'absolute', bottom: '16px', left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: '8px', zIndex: 10 }}>
           {images.map((_, idx) => (
             <div key={idx} style={{ width: '6px', height: '6px', borderRadius: '50%', background: idx === 0 ? '#fff' : 'rgba(255,255,255,0.4)', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
           ))}
        </div>
      </div>

    </div>
  );
}
