import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "About Us | Shivaan Studio",
  description: "SHIVAN is a premium menswear brand that blends timeless Indian heritage with contemporary sophistication.",
};

export default function AboutPage() {
  return (
    <main style={{ minHeight: '85vh', background: 'var(--color-canvas)', padding: '64px 24px 120px 24px' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        
        {/* Breadcrumb / Tag */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            The Brand &bull; Our Story
          </span>
        </div>

        {/* Hero Title */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 400, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px', color: 'var(--color-dark)' }}>
            About Us
          </h1>
          <div style={{ width: '48px', height: '2px', background: 'var(--color-dark)', margin: '0 auto 24px auto' }} />
          <p style={{ fontSize: '18px', lineHeight: '1.7', color: 'var(--color-dark)', maxWidth: '780px', margin: '0 auto', fontWeight: 400, fontStyle: 'italic' }}>
            &ldquo;Built on the philosophy of Stitch &amp; Style, SHIVAN is dedicated to crafting garments that reflect elegance, individuality, and refined craftsmanship.&rdquo;
          </p>
        </div>

        {/* Narrative Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', marginBottom: '64px', fontSize: '15px', lineHeight: '1.85', color: 'var(--color-dark)' }}>
          <p>
            <strong>SHIVAN</strong> is a premium menswear brand that blends timeless Indian heritage with contemporary sophistication. Founded with a vision to redefine men’s ethnic and occasion wear, SHIVAN specializes in bespoke tailoring and ready-to-wear collections that cater to modern men who appreciate detail, quality, and style.
          </p>

          <p>
            At SHIVAN, we believe that clothing is more than just fashion—it is an expression of identity. Every piece we create tells a story of craftsmanship, culture, and confidence.
          </p>
        </div>

        {/* Brand Pillars Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px', marginBottom: '72px' }}>
          <div style={{ background: 'var(--color-studio)', padding: '36px 28px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
              01 &bull; Bespoke Tailoring
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.05em', marginBottom: '12px' }}>
              Stitch &amp; Style
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)' }}>
              Precise, sculptural tailoring engineered to complement individual posture, balance, and proportions.
            </p>
          </div>

          <div style={{ background: 'var(--color-studio)', padding: '36px 28px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
              02 &bull; Heritage Refined
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.05em', marginBottom: '12px' }}>
              Artisanal Legacy
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)' }}>
              Timeless Indian textiles and intricate embroideries translated into sharp, modern silhouettes.
            </p>
          </div>

          <div style={{ background: 'var(--color-studio)', padding: '36px 28px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
              03 &bull; Versatility
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.05em', marginBottom: '12px' }}>
              Day to Evening
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)' }}>
              Garments and curated accessories designed to transition seamlessly from boardroom to celebration.
            </p>
          </div>
        </div>

        {/* Vision Card */}
        <div style={{ background: '#ffffff', padding: '48px 40px', borderLeft: '4px solid var(--color-dark)', borderTop: '1px solid var(--color-lines)', borderRight: '1px solid var(--color-lines)', borderBottom: '1px solid var(--color-lines)', marginBottom: '56px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
            Our Purpose
          </span>
          <h2 style={{ fontSize: '24px', fontWeight: 400, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Our Vision
          </h2>
          <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--color-dark)' }}>
            To become a leading name in luxury menswear by delivering exceptional craftsmanship, innovative designs, and a personalized styling experience.
          </p>
        </div>

        {/* Collections & Accessories Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '64px', fontSize: '15px', lineHeight: '1.85', color: 'var(--color-dark)' }}>
          <p>
            Our collections reflect the dynamic and diverse needs of today’s man. Whether you’re looking for workwear that transitions easily to after-hours, or casual weekend attire that’s both stylish and comfortable, SHIVAN has you covered. We also offer a wide selection of accessories, from belts and bags to hats and scarves, ensuring that every aspect of your outfit speaks to your personality.
          </p>

          <p style={{ fontSize: '17px', fontWeight: 500, color: 'var(--color-dark)', letterSpacing: '0.02em', borderTop: '1px solid var(--color-lines)', paddingTop: '32px', marginTop: '16px' }}>
            Welcome to SHIVAN—where style meets purpose, and every man can express his individuality.
          </p>
        </div>

        {/* Action CTAs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', paddingTop: '16px' }}>
          <Link 
            href="/catalog" 
            className="btn-primary" 
            style={{ padding: '16px 36px', letterSpacing: '0.15em', fontSize: '12px' }}
          >
            EXPLORE COLLECTIONS
          </Link>
          <Link 
            href="/contact" 
            style={{ padding: '16px 36px', letterSpacing: '0.15em', fontSize: '12px', border: '1px solid var(--color-dark)', color: 'var(--color-dark)', textTransform: 'uppercase' }}
          >
            CONTACT ATELIER
          </Link>
        </div>

      </div>
    </main>
  );
}
