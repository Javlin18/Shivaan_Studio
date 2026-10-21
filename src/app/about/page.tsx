import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: "About Us | Shivaan Studio",
  description: "SHIVAN is a premium menswear brand that blends timeless Indian heritage with contemporary sophistication.",
};

export default function AboutPage() {
  return (
    <main style={{ minHeight: '100vh', background: 'var(--color-canvas)', color: 'var(--color-dark)', overflowX: 'hidden' }}>
      
      {/* ── 1. Hero Editorial Section ── */}
      <section style={{ position: 'relative', borderBottom: '1px solid var(--color-lines)', padding: '80px 24px 72px 24px', background: 'linear-gradient(180deg, #FBF9F5 0%, #F5F1EA 100%)' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto', textAlign: 'center' }}>
          
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <span style={{ height: '1px', width: '28px', background: 'var(--color-text-secondary)' }} />
            <span style={{ fontSize: '11px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
              The Brand &bull; Our Story
            </span>
            <span style={{ height: '1px', width: '28px', background: 'var(--color-text-secondary)' }} />
          </div>

          <h1 style={{ 
            fontFamily: "'Bodoni Moda', 'Instrument Serif', Georgia, serif", 
            fontSize: 'clamp(42px, 7vw, 76px)', 
            fontWeight: 400, 
            letterSpacing: '0.04em', 
            textTransform: 'uppercase', 
            lineHeight: 1.05, 
            marginBottom: '28px',
            color: '#1C1917'
          }}>
            Stitch &amp; Style
          </h1>

          <p style={{ 
            fontFamily: "'Instrument Serif', Georgia, serif",
            fontStyle: 'italic',
            fontSize: 'clamp(20px, 2.5vw, 26px)', 
            lineHeight: '1.6', 
            color: '#4A4641', 
            maxWidth: '820px', 
            margin: '0 auto 36px auto',
            fontWeight: 400
          }}>
            &ldquo;SHIVAN is dedicated to crafting garments that reflect elegance, individuality, and refined craftsmanship.&rdquo;
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link 
              href="/catalog" 
              className="btn-primary" 
              style={{ padding: '16px 36px', fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase' }}
            >
              Explore Collections
            </Link>
            <Link 
              href="/contact" 
              style={{ 
                padding: '16px 36px', 
                fontSize: '11px', 
                letterSpacing: '0.18em', 
                textTransform: 'uppercase',
                border: '1px solid var(--color-dark)',
                color: 'var(--color-dark)',
                background: '#ffffff',
                borderRadius: '4px'
              }}
            >
              Book Private Fitting
            </Link>
          </div>

        </div>
      </section>

      {/* ── 2. Editorial Narrative Section with Atelier Photography ── */}
      <section style={{ maxWidth: '1180px', margin: '0 auto', padding: '96px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '64px', alignItems: 'center' }}>
          
          {/* Left Column: Couture Garment Showcase */}
          <div style={{ position: 'relative' }}>
            <div style={{ 
              position: 'relative', 
              aspectRatio: '3/4', 
              borderRadius: '4px', 
              overflow: 'hidden', 
              boxShadow: '0 20px 40px rgba(0,0,0,0.07)',
              border: '1px solid var(--color-lines)',
              background: '#F0EBE1'
            }}>
              <Image 
                src="https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev/products/v2/2e635364-c221-4d57-8ed8-07265b21e81e.webp" 
                alt="White Open Jodhpuri Set by Shivaan Studio" 
                fill 
                sizes="(max-width: 768px) 100vw, 50vw" 
                priority
                style={{ objectFit: 'cover' }} 
              />
              <div style={{ 
                position: 'absolute', 
                bottom: 0, 
                left: 0, 
                right: 0, 
                padding: '24px', 
                background: 'linear-gradient(180deg, transparent 0%, rgba(28,25,23,0.85) 100%)', 
                color: '#ffffff' 
              }}>
                <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.8, display: 'block', marginBottom: '4px' }}>
                  Atelier Archive
                </span>
                <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: '18px', fontWeight: 400, letterSpacing: '0.05em' }}>
                  White Open Jodhpuri Set &bull; Botanical Silk Weave
                </span>
              </div>
            </div>

            {/* Floating Luxury Detail Badge */}
            <div style={{ 
              position: 'absolute', 
              top: '-20px', 
              right: '-20px', 
              background: '#ffffff', 
              border: '1px solid var(--color-lines)', 
              padding: '16px 22px', 
              borderRadius: '4px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
              display: 'none',
              // Show on desktop via styling or container
            }}>
              <span style={{ fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block' }}>
                Hand-Tailored
              </span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-dark)' }}>
                Pan-India &bull; Global Orders
              </span>
            </div>
          </div>

          {/* Right Column: Narrative Copy */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div>
              <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
                Artisanal Lineage
              </span>
              <h2 style={{ 
                fontFamily: "'Bodoni Moda', Georgia, serif", 
                fontSize: 'clamp(28px, 4vw, 42px)', 
                fontWeight: 400, 
                letterSpacing: '0.03em', 
                lineHeight: 1.2,
                color: '#1C1917' 
              }}>
                Heritage Refined for the Modern Silhouette
              </h2>
            </div>

            <div style={{ width: '40px', height: '2px', background: '#1C1917' }} />

            <div style={{ fontSize: '15px', lineHeight: '1.9', color: '#4A4641', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <p>
                <strong>SHIVAN</strong> is a premium menswear brand that blends timeless Indian heritage with contemporary sophistication. Built on the philosophy of <em style={{ fontStyle: 'italic', fontWeight: 500 }}>&ldquo;Stitch &amp; Style&rdquo;</em>, SHIVAN is dedicated to crafting garments that reflect elegance, individuality, and refined craftsmanship.
              </p>

              <p>
                Founded with a vision to redefine men’s ethnic and occasion wear, SHIVAN specializes in bespoke tailoring and ready-to-wear collections that cater to modern men who appreciate detail, quality, and style.
              </p>

              <div style={{ 
                background: 'var(--color-studio)', 
                padding: '24px 28px', 
                borderLeft: '3px solid #1C1917', 
                borderRadius: '0 4px 4px 0',
                marginTop: '8px'
              }}>
                <p style={{ 
                  fontFamily: "'Instrument Serif', Georgia, serif", 
                  fontStyle: 'italic', 
                  fontSize: '19px', 
                  lineHeight: '1.6', 
                  color: '#1C1917', 
                  margin: 0 
                }}>
                  &ldquo;At SHIVAN, we believe that clothing is more than just fashion—it is an expression of identity. Every piece we create tells a story of craftsmanship, culture, and confidence.&rdquo;
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── 3. Our Vision Statement Banner (Dark Couture Contrast) ── */}
      <section style={{ background: '#1C1917', color: '#FDFDFB', padding: '96px 24px' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto', textAlign: 'center' }}>
          <span style={{ 
            fontSize: '11px', 
            letterSpacing: '0.3em', 
            textTransform: 'uppercase', 
            color: '#C9A86A', 
            display: 'block', 
            marginBottom: '20px',
            fontWeight: 500
          }}>
            Our Purpose &bull; Our Vision
          </span>

          <h2 style={{ 
            fontFamily: "'Bodoni Moda', Georgia, serif", 
            fontSize: 'clamp(28px, 4.5vw, 48px)', 
            fontWeight: 400, 
            letterSpacing: '0.04em', 
            lineHeight: 1.3, 
            marginBottom: '32px',
            color: '#FFFFFF'
          }}>
            &ldquo;To become a leading name in luxury menswear by delivering exceptional craftsmanship, innovative designs, and a personalized styling experience.&rdquo;
          </h2>

          <div style={{ width: '48px', height: '2px', background: '#C9A86A', margin: '0 auto 36px auto' }} />

          <p style={{ 
            fontSize: '16px', 
            lineHeight: '1.9', 
            color: '#D1CAC2', 
            maxWidth: '760px', 
            margin: '0 auto',
            fontWeight: 300
          }}>
            Our collections reflect the dynamic and diverse needs of today’s man. Whether you’re looking for workwear that transitions easily to after-hours, or casual weekend attire that’s both stylish and comfortable, SHIVAN has you covered.
          </p>
        </div>
      </section>

      {/* ── 4. Brand Pillars & Craft Details ── */}
      <section style={{ maxWidth: '1180px', margin: '0 auto', padding: '96px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
            Atelier Standards
          </span>
          <h2 style={{ 
            fontFamily: "'Bodoni Moda', Georgia, serif", 
            fontSize: 'clamp(28px, 4vw, 42px)', 
            fontWeight: 400, 
            letterSpacing: '0.04em',
            textTransform: 'uppercase'
          }}>
            The Pillars of SHIVAN
          </h2>
          <div style={{ width: '36px', height: '2px', background: 'var(--color-dark)', margin: '20px auto 0 auto' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          
          {/* Pillar 1 */}
          <div style={{ 
            background: '#ffffff', 
            padding: '44px 36px', 
            borderRadius: '4px', 
            border: '1px solid var(--color-lines)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <div>
              <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: '32px', color: '#C9A86A', display: 'block', marginBottom: '16px', fontWeight: 400 }}>
                01
              </span>
              <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                Bespoke Tailoring
              </h3>
              <p style={{ fontSize: '14px', lineHeight: '1.8', color: 'var(--color-text-secondary)', margin: 0 }}>
                Every garment begins with anatomical precision. Hand-sculpted shoulder profiles, floating canvas interlinings, and individualized measurements designed to contour effortlessly to your form.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--color-lines)', marginTop: '28px', paddingTop: '16px', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 600 }}>
              Stitch &amp; Style Discipline &rarr;
            </div>
          </div>

          {/* Pillar 2 */}
          <div style={{ 
            background: '#ffffff', 
            padding: '44px 36px', 
            borderRadius: '4px', 
            border: '1px solid var(--color-lines)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <div>
              <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: '32px', color: '#C9A86A', display: 'block', marginBottom: '16px', fontWeight: 400 }}>
                02
              </span>
              <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                Heritage Artistry
              </h3>
              <p style={{ fontSize: '14px', lineHeight: '1.8', color: 'var(--color-text-secondary)', margin: 0 }}>
                We draw from centuries of Indian artisanal weaving, zardozi needlework, and botanical motifs, distilling classical grandeur into sharp, contemporary eveningwear.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--color-lines)', marginTop: '28px', paddingTop: '16px', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 600 }}>
              Pure Silks &amp; Handloom &rarr;
            </div>
          </div>

          {/* Pillar 3 */}
          <div style={{ 
            background: '#ffffff', 
            padding: '44px 36px', 
            borderRadius: '4px', 
            border: '1px solid var(--color-lines)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <div>
              <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: '32px', color: '#C9A86A', display: 'block', marginBottom: '16px', fontWeight: 400 }}>
                03
              </span>
              <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                Complete Wardrobe
              </h3>
              <p style={{ fontSize: '14px', lineHeight: '1.8', color: 'var(--color-text-secondary)', margin: 0 }}>
                Beyond occasion wear, SHIVAN offers curated accessories—from belts and bags to hats and scarves—ensuring every touchpoint of your attire radiates deliberate poise.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--color-lines)', marginTop: '28px', paddingTop: '16px', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 600 }}>
              Curated Accessories &rarr;
            </div>
          </div>

        </div>
      </section>

      {/* ── 5. Second Editorial Showcase: Accessories & Welcome ── */}
      <section style={{ background: 'var(--color-studio)', borderTop: '1px solid var(--color-lines)', borderBottom: '1px solid var(--color-lines)', padding: '96px 24px' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '64px', alignItems: 'center' }}>
            
            {/* Left: Narrative & Welcome */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                Versatility &amp; Accessories
              </span>

              <h2 style={{ 
                fontFamily: "'Bodoni Moda', Georgia, serif", 
                fontSize: 'clamp(28px, 4vw, 42px)', 
                fontWeight: 400, 
                letterSpacing: '0.03em',
                lineHeight: 1.25,
                color: '#1C1917'
              }}>
                Curated Details for Every Aspect of Your Outfit
              </h2>

              <p style={{ fontSize: '15px', lineHeight: '1.85', color: '#4A4641', margin: 0 }}>
                We also offer a wide selection of accessories, from belts and bags to hats and scarves, ensuring that every aspect of your outfit speaks to your personality. Whether transitioning from boardroom engagements to grand celebrations, our pieces embody understated luxury.
              </p>

              <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '28px', marginTop: '8px' }}>
                <p style={{ 
                  fontFamily: "'Bodoni Moda', serif", 
                  fontSize: '20px', 
                  color: '#1C1917', 
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                  marginBottom: '16px' 
                }}>
                  Welcome to SHIVAN—where style meets purpose, and every man can express his individuality.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '40px', height: '1px', background: 'var(--color-dark)' }} />
                  <span style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                    Team Shivaan Studio
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '16px' }}>
                <Link 
                  href="/locator" 
                  className="btn-primary" 
                  style={{ padding: '14px 28px', fontSize: '11px', letterSpacing: '0.15em' }}
                >
                  VISIT ATELIER
                </Link>
                <Link 
                  href="/contact" 
                  style={{ 
                    padding: '14px 28px', 
                    fontSize: '11px', 
                    letterSpacing: '0.15em', 
                    border: '1px solid var(--color-dark)', 
                    background: '#ffffff',
                    color: 'var(--color-dark)',
                    borderRadius: '4px'
                  }}
                >
                  GET IN TOUCH
                </Link>
              </div>
            </div>

            {/* Right: Regalia Sherwani Photography */}
            <div style={{ 
              position: 'relative', 
              aspectRatio: '3/4', 
              borderRadius: '4px', 
              overflow: 'hidden', 
              boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
              border: '1px solid var(--color-lines)',
              background: '#EAE5DC'
            }}>
              <Image 
                src="https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev/products/v2/028fe12d-a358-4036-a48c-616415643d1b.webp" 
                alt="Ivory Regal Embroidered Sherwani by Shivaan Studio" 
                fill 
                sizes="(max-width: 768px) 100vw, 50vw" 
                style={{ objectFit: 'cover' }} 
              />
              <div style={{ 
                position: 'absolute', 
                bottom: 0, 
                left: 0, 
                right: 0, 
                padding: '24px', 
                background: 'linear-gradient(180deg, transparent 0%, rgba(28,25,23,0.85) 100%)', 
                color: '#ffffff' 
              }}>
                <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.8, display: 'block', marginBottom: '4px' }}>
                  Handcrafted Occasion Wear
                </span>
                <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: '18px', fontWeight: 400, letterSpacing: '0.05em' }}>
                  Ivory Regal Embroidered Sherwani
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 6. Bottom Brand Navigation Bar ── */}
      <section style={{ maxWidth: '1180px', margin: '0 auto', padding: '64px 24px 96px 24px', textAlign: 'center' }}>
        <span style={{ fontSize: '10px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '24px' }}>
          Explore The House
        </span>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', flexWrap: 'wrap' }}>
          <Link href="/locator" style={{ fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Store Locator &rarr;
          </Link>
          <Link href="/contact" style={{ fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Client Concierge &rarr;
          </Link>
          <Link href="/careers" style={{ fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Careers &amp; Atelier &rarr;
          </Link>
          <Link href="/catalog" style={{ fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            All Collections &rarr;
          </Link>
        </div>
      </section>

    </main>
  );
}
