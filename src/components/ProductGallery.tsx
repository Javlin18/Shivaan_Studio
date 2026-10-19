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
  const desktopSlide = (direction: 'left' | 'right') => {
    const currentIndex = images.indexOf(activeImg);
    if (currentIndex === -1) return;
    
    if (direction === 'left') {
      const prevIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
      setActiveImg(images[prevIndex]);
    } else {
      const nextIndex = currentIndex === images.length - 1 ? 0 : currentIndex + 1;
      setActiveImg(images[nextIndex]);
    }
  };

  return (
    <div className="product-mobile-wrapper" style={{ flex: 1.2, display: 'flex', gap: '24px', height: 'fit-content', position: 'relative' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .product-mobile-track {
          display: none;
        }
        .mobile-gallery-controls {
          display: none;
        }
        @media (max-width: 900px) {
          .product-mobile-wrapper {
            margin-top: -24px !important;
            margin-left: -16px !important;
            margin-right: -16px !important;
            width: calc(100% + 32px) !important;
          }
          .product-mobile-track {
            display: flex !important;
            flex-direction: row !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scroll-snap-type: x mandatory !important;
            scrollbar-width: none !important;
            width: 100% !important;
            height: 100% !important;
          }
          .product-mobile-track::-webkit-scrollbar { display: none !important; }
          .product-mobile-slide {
            flex: 0 0 100% !important;
            scroll-snap-align: center !important;
            position: relative;
          }
          .mobile-gallery-controls {
            display: block !important;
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
                 <Image src={img} alt={`Gallery Thumbnail ${i}`} fill sizes="80px" loading="lazy" style={{ objectFit: 'cover', objectPosition: 'top' }} />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main Container Wrapper */}
      <div style={{ flex: 1, position: 'relative', aspectRatio: '3/4', background: 'var(--color-studio)', overflow: 'hidden' }}>
        
        {images.length === 0 ? (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mute)' }}>
            <span style={{ fontSize: '11px', letterSpacing: '0.1em' }}>NO IMAGE AVAILABLE</span>
          </div>
        ) : (
          <>
            {/* Desktop Engine ONLY shows active image natively, but now accepts slider buttons */}
            <div className="mobile-hide-thumbnails" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 5 }}>
                {activeImg && activeImg.trim() !== '' && (
                   <Image key={activeImg} src={activeImg} alt="Primary Showcase" fill sizes="(max-width: 768px) 100vw, 50vw" priority style={{ objectFit: 'cover', objectPosition: 'top' }} />
                )}
                
                {/* Desktop UX Arrow Overlays */}
                {images.length > 1 && (
                  <>
                    <button onClick={() => desktopSlide('left')} style={{ position: 'absolute', top: '50%', left: '24px', transform: 'translateY(-50%)', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.85)', color: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', cursor: 'pointer', zIndex: 10, transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = '#fff'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.85)'}>
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg>
                    </button>
                    <button onClick={() => desktopSlide('right')} style={{ position: 'absolute', top: '50%', right: '24px', transform: 'translateY(-50%)', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.85)', color: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', cursor: 'pointer', zIndex: 10, transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = '#fff'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.85)'}>
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg>
                    </button>
                  </>
                )}
            </div>

            {/* Mobile Scroll Engine perfectly isolated */}
            <div ref={scrollRef} className="product-mobile-track" style={{ zIndex: 1 }}>
              {images.map((img, idx) => (
                 <div key={idx} className="product-mobile-slide" style={{ position: 'relative', width: '100%', height: '100%', flexShrink: 0 }}>
                    {img && img.trim() !== '' && (
                       <Image src={img} alt={`Mobile Swipe Image ${idx}`} fill sizes="100vw" loading={idx === 0 ? "eager" : "lazy"} style={{ objectFit: 'cover', objectPosition: 'top' }} />
                    )}
                 </div>
              ))}
            </div>

            {/* Mobile UI Overlay Engine perfectly absolute safely OUT of the track */}
            {images.length > 1 && (
              <div className="mobile-gallery-controls" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 10 }}>
                
                {/* Elegant Slider Arrows */}
                <button onClick={() => slide('left')} style={{ pointerEvents: 'auto', position: 'absolute', top: '50%', left: '16px', transform: 'translateY(-50%)', width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.7)', color: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg>
                </button>
                <button onClick={() => slide('right')} style={{ pointerEvents: 'auto', position: 'absolute', top: '50%', right: '16px', transform: 'translateY(-50%)', width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.7)', color: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg>
                </button>

                {/* Gallery Pagination Dots */}
                <div style={{ position: 'absolute', bottom: '16px', left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                   {images.map((_, idx) => (
                     <div key={idx} style={{ width: '5px', height: '5px', borderRadius: '50%', background: idx === 0 ? 'var(--color-dark)' : 'rgba(0,0,0,0.2)' }} />
                   ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
