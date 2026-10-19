"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export type Slide = {
  image: string;
  title: string;
  subtitle: string;
  url: string;
  urlLabel?: string;
};

export default function HeroCarousel({ slides = [] }: { slides: Slide[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    
    // Auto-rotate every 5 seconds securely
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [slides.length]);

  if (!slides || slides.length === 0) {
    return (
      <section style={{ height: 'calc(100vh / 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'black', color: 'white' }}>
        <h2 style={{ fontFamily: 'var(--font-base)', textTransform: 'uppercase', fontSize: '24px', letterSpacing: '0.15em' }}>Awaiting CMS Configurations</h2>
      </section>
    );
  }

  return (
    <section style={{ position: 'relative', height: 'calc(100vh / 0.9)', width: '100%', overflow: 'hidden' }}>
      
      {slides.map((slide, idx) => (
         <div 
           key={idx} 
           style={{ 
             position: 'absolute', 
             top: 0, left: 0, width: '100%', height: '100%',
             opacity: idx === currentIndex ? 1 : 0,
             transition: 'opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
             zIndex: idx === currentIndex ? 5 : 1
           }}
         >
           <Image 
             src={slide.image || '/assets/hero-new.jpg'} 
             alt={slide.title} 
             fill 
             sizes="100vw"
             style={{ objectFit: 'cover', objectPosition: 'center 30%' }} 
             priority={idx === 0} 
           />
           <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.65) 100%)' }} />
         </div>
      ))}
      
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <div style={{ textAlign: 'center', color: 'white', marginTop: '10vh', pointerEvents: 'auto' }}>
          <h1 className="responsive-hero-h1" style={{ fontSize: '11px', letterSpacing: '0.4em', textTransform: 'uppercase', marginBottom: '32px', transition: 'all 0.5s ease', opacity: 1 }} key={`title-${currentIndex}`}>
             {slides[currentIndex]?.title}
          </h1>
          <h2 className="responsive-hero-h2" style={{ fontFamily: 'var(--font-base)', textTransform: 'uppercase', fontSize: '48px', fontWeight: 300, letterSpacing: '0.15em', marginBottom: '32px' }} key={`sub-${currentIndex}`}>
            {slides[currentIndex]?.subtitle}
          </h2>
          {slides[currentIndex]?.url && (
            <Link href={slides[currentIndex].url} className="btn-outline-white" style={{ pointerEvents: 'auto', display: 'inline-block' }}>
              {slides[currentIndex].urlLabel || 'Enter the Collection'}
            </Link>
          )}
        </div>
      </div>
      
      {/* Sliding Indicators for multiple images */}
      {slides.length > 1 && (
        <div style={{ position: 'absolute', bottom: '48px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '16px', zIndex: 15, pointerEvents: 'auto' }}>
          {slides.map((_, idx) => (
             <button 
               key={idx}
               onClick={() => setCurrentIndex(idx)}
               style={{
                 width: '40px',
                 height: '2px',
                 backgroundColor: idx === currentIndex ? 'white' : 'rgba(255,255,255,0.3)',
                 transition: 'background-color 0.4s ease'
               }}
               aria-label={`Go to slide ${idx + 1}`}
             />
          ))}
        </div>
      )}
      
    </section>
  );
}
