import { notFound } from 'next/navigation';
import AboutPage from '@/app/about/page';
import StoreLocatorPage from '@/app/locator/page';
import ContactPage from '@/app/contact/page';
import CareersPage from '@/app/careers/page';
import Link from 'next/link';

const contentMap: Record<string, { title: string, category: string, body: string }> = {
  'terms': {
    title: 'Terms of Service',
    category: 'Legal & Compliance',
    body: `
Welcome to Shivaan Studio. These Terms of Service outline the rules and regulations for the use of our website and services.

**1. General Conditions**
By accessing this website, we assume you accept these terms and conditions. Do not continue to use Shivaan Studio if you do not agree to take all of the terms and conditions stated on this page.

**2. Trademarks & Copyrights**
All physical designs, silhouettes, patterns, and digital content are strictly the intellectual property of Shivaan Studio. Unauthorized reproduction or commercial utilization of our designs will result in immediate legal action.

**3. Modifications to the Service and Prices**
Prices for our products are subject to change without notice. We reserve the right at any time to modify or discontinue the Service (or any part or content thereof) without notice at any time.

**4. Errors, Inaccuracies, and Omissions**
Occasionally there may be information on our site or in the Service that contains typographical errors, inaccuracies, or omissions that may relate to product descriptions, pricing, promotions, offers, product shipping charges, transit times, and availability. We reserve the right to correct any errors.
    `
  },
  'privacy': {
    title: 'Privacy Policy',
    category: 'Security & Data Protection',
    body: `
At Shivaan Studio, accessible from shivaanstudio.in, one of our main priorities is the privacy of our visitors.

**Information We Collect**
We seamlessly encrypt and store your name, email, and shipping destinations in our Secure Vault Array. Payment instrumentation is handled purely through our Razorpay checkout tunnel; we never physically store your credit card information natively.

**How We Use Your Information**
The data we collect is utilized strictly to fulfill your orders, process bespoke tailoring requirements, and communicate exclusive capsule releases.

**Data Security**
We employ stringent cryptographic hashing and SSL protocols alongside our Convex Database mapping to ensure all metrics and datasets belonging to you are impervious to external breach.
    `
  },
  'shipping': {
    title: 'Shipping Policy',
    category: 'Logistics & Transit',
    body: `
**Processing Capabilities**
All orders placed on Shivaan Studio are meticulously processed within a 7-day lead time due to the bespoke and high-couture nature of our garments. We operate Monday through Friday, excluding public holidays.

**Transit Timelines**
Standard Pan-India logistics generally take 3 to 5 business days after leaving our atelier. Next-day air capabilities are available on specialized requests targeting tier-1 metro cities.

**Tracking Matrices**
You will receive a real-time airway bill cryptographic hash via email and SMS the moment your parcel is manifested.
    `
  },
  'returns': {
    title: 'Returns & Refund Policy',
    category: 'Client Satisfaction',
    body: `
**Return Eligibility**
Given the bespoke, tailored dimension of our craft, Returns are ONLY accepted if there is a fundamental structural manufacturing defect in the garment out of the box, or if the incorrect size was shipped by us. Standard buyer-remorse returns are not structurally supported due to sanitary and inventory mapping constraints.

**Timeframe**
Clients must notify us within 48 hours of delivery signature reception to initiate a return diagnostic.

**Refund Trajectory**
Approved defects will be processed immediately upon safe reception of the returned asset. Capital will bounce back via the Razorpay gateway natively to the originating card within 5 to 7 business days.
    `
  }
};

const BRAND_PAGES = ['about', 'about-us', 'locator', 'store-locator', 'contact', 'contact-us', 'careers', 'jobs'];

export function generateStaticParams() {
  const policyKeys = Object.keys(contentMap);
  const allSlugs = [...policyKeys, ...BRAND_PAGES];
  return allSlugs.map((slug) => ({ slug }));
}

export default async function StaticPageProvider({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Direct render of dedicated luxury pages so both /pages/... and /... look stunning
  if (slug === 'about' || slug === 'about-us') {
    return <AboutPage />;
  }
  if (slug === 'locator' || slug === 'store-locator') {
    return <StoreLocatorPage />;
  }
  if (slug === 'contact' || slug === 'contact-us') {
    return <ContactPage />;
  }
  if (slug === 'careers' || slug === 'jobs') {
    return <CareersPage />;
  }

  const data = contentMap[slug];
  if (!data) return notFound();

  // Robust paragraph splitting supporting actual newlines
  const paragraphs = data.body.trim().split(/\n\s*\n/);

  return (
    <main style={{ minHeight: '85vh', padding: '64px 24px 120px 24px', background: 'var(--color-canvas)', color: 'var(--color-dark)' }}>
      <div style={{ maxWidth: '840px', margin: '0 auto' }}>
        
        {/* Breadcrumb / Tag */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            Policies &bull; {data.category}
          </span>
        </div>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1 style={{ 
            fontFamily: "'Bodoni Moda', 'Instrument Serif', Georgia, serif", 
            fontSize: 'clamp(32px, 5vw, 52px)', 
            fontWeight: 400, 
            letterSpacing: '0.04em', 
            textTransform: 'uppercase', 
            marginBottom: '16px',
            color: '#1C1917' 
          }}>
            {data.title}
          </h1>
          <div style={{ width: '40px', height: '2px', background: '#1C1917', margin: '0 auto' }} />
        </div>

        {/* Content Card */}
        <div style={{ 
          background: '#ffffff', 
          border: '1px solid var(--color-lines)', 
          borderRadius: '4px', 
          padding: '48px 40px', 
          boxShadow: '0 4px 24px rgba(0,0,0,0.02)' 
        }}>
          <article style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '15px', lineHeight: '1.85', color: '#3A3631' }}>
            {paragraphs.map((p, idx) => {
              // Check if paragraph starts with a section heading e.g. **Heading**
              const match = p.match(/^\*\*(.*?)\*\*\s*([\s\S]*)$/);
              if (match) {
                return (
                  <div key={idx} style={{ marginTop: idx > 0 ? '16px' : '0' }}>
                    <h3 style={{ 
                      fontSize: '15px', 
                      fontWeight: 600, 
                      letterSpacing: '0.08em', 
                      textTransform: 'uppercase', 
                      color: '#1C1917', 
                      marginBottom: '8px' 
                    }}>
                      {match[1]}
                    </h3>
                    {match[2] && <p style={{ margin: 0 }}>{match[2]}</p>}
                  </div>
                );
              }
              return (
                <p key={idx} style={{ margin: 0 }}>
                  {p}
                </p>
              );
            })}
          </article>
        </div>

        {/* Footer Navigation */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '48px' }}>
          <Link href="/" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            &larr; Back to Boutique
          </Link>
          <span style={{ color: 'var(--color-lines)' }}>&bull;</span>
          <Link href="/contact" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Concierge Assistance
          </Link>
        </div>

      </div>
    </main>
  );
}
