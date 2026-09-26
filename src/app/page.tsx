"use client";

import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <main style={{ backgroundColor: 'var(--color-canvas)' }}>
      
      {/* Cinematic Hero */}
      <section style={{ position: 'relative', height: 'calc(100vh / 0.9)', width: '100%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="hero-scale" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
          <Image src="/assets/hero-new.jpg" alt="Shivaan Couture" fill style={{ objectFit: 'cover', objectPosition: 'center 30%' }} priority />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.6) 100%)' }} />
        </div>
        
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', color: 'white', marginTop: '10vh' }}>
          <h1 style={{ fontSize: '11px', letterSpacing: '0.4em', textTransform: 'uppercase', marginBottom: '32px' }}>India Couture '26</h1>
          <h2 style={{ fontFamily: 'var(--font-base)', textTransform: 'uppercase', fontSize: '48px', fontWeight: 300, letterSpacing: '0.15em', marginBottom: '32px' }}>
            Bespoke Sculpture
          </h2>
          <Link href="/catalog" style={{ display: 'inline-block', border: '1px solid white', padding: '16px 48px', fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'white', transition: 'background-color 0.4s ease' }} onMouseEnter={(e) => {e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.color = 'black';}} onMouseLeave={(e) => {e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'white';}}>
            Enter the Collection
          </Link>
        </div>
      </section>

      {/* Kinetic Marquee */}
      <section className="marquee-container">
        <div className="marquee-content">
          <span>Architectural Menswear</span>
          <span>·</span>
          <span>Origami Draped Forms</span>
          <span>·</span>
          <span>Handcrafted in New Delhi</span>
          <span>·</span>
          <span>Exclusive Bespoke Fittings</span>
          <span>·</span>
          <span>Architectural Menswear</span>
          <span>·</span>
          <span>Origami Draped Forms</span>
          <span>·</span>
          <span>Handcrafted in New Delhi</span>
          <span>·</span>
          <span>Exclusive Bespoke Fittings</span>
        </div>
      </section>

      {/* Asymmetrical Bento Grid */}
      <section style={{ padding: '120px 48px', maxWidth: '1440px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h3 style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>The Core DNA</h3>
          <h2 style={{ fontSize: '28px', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Structural Opulence</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '48px', alignItems: 'center' }}>
          <div className="img-zoom-container" style={{ position: 'relative', aspectRatio: '4/5', width: '100%' }}>
             <Image className="img-zoom-inner" src="/assets/grid-2.png" alt="Structured Tuxedo Drape" fill style={{ objectFit: 'cover' }} />
             <div style={{ position: 'absolute', bottom: '32px', left: '32px', color: 'var(--color-dark)', zIndex: 10 }}>
               <h3 style={{ fontSize: '16px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Tuxedos</h3>
               <Link href="/catalog?category=Tuxedo" style={{ fontSize: '11px', fontStyle: 'italic', letterSpacing: '0.1em', borderBottom: '1px solid var(--color-dark)', paddingBottom: '4px' }}>View Sculptures</Link>
             </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
             <div className="img-zoom-container" style={{ position: 'relative', aspectRatio: '3/4', width: '85%', margin: '0 auto' }}>
                <Image className="img-zoom-inner" src="/assets/grid-1.png" alt="Sherwani Embroidery Detail" fill style={{ objectFit: 'cover' }} />
                 <div style={{ position: 'absolute', bottom: '32px', right: '32px', color: 'white', textAlign: 'right', zIndex: 10 }}>
                   <h3 style={{ fontSize: '16px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Sherwanis</h3>
                   <Link href="/catalog?category=Sherwani" style={{ fontSize: '11px', fontStyle: 'italic', letterSpacing: '0.1em', borderBottom: '1px solid white', paddingBottom: '4px' }}>View Heritage</Link>
                 </div>
             </div>
             
             <div style={{ padding: '0 48px' }}>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8', fontSize: '13px', fontStyle: 'italic' }}>
                  "We construct garments not as clothing, but as anatomy. Every fold is pre-calculated, every thread is an engineered reinforcement of the modern Indian man's inherent majesty."
                </p>
             </div>
          </div>
        </div>
      </section>

      {/* The Void: Action Layer */}
      <section style={{ padding: '160px 48px', backgroundColor: 'var(--color-dark)', color: 'var(--color-canvas)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-shivaan)', fontStyle: 'italic', fontSize: '48px', marginBottom: '24px' }}>Bespoke Tailoring</h2>
        <p style={{ maxWidth: '600px', fontSize: '14px', lineHeight: '1.8', color: 'rgba(255,255,255,0.7)', marginBottom: '48px' }}>
          Experience the pinnacle of anatomical mapping. Our master tailors traverse globally to structure raw elements strictly to your physique. Delhi · Mumbai · London.
        </p>
        <button onClick={() => alert('Secure Database Socket Connection: Request Authorized')} style={{ border: '1px solid var(--color-canvas)', padding: '16px 48px', fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', transition: 'all 0.4s ease' }} onMouseEnter={(e) => {e.currentTarget.style.backgroundColor = 'var(--color-canvas)'; e.currentTarget.style.color = 'var(--color-dark)';}} onMouseLeave={(e) => {e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--color-canvas)';}}>
          Book A Studio Fitting
        </button>
      </section>

    </main>
  );
}
