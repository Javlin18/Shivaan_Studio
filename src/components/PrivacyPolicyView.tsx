import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicyView() {
  const sections = [
    {
      num: "01",
      title: "Information We Collect",
      intro: "When you interact with us, we may collect the following information:",
      bullets: [
        "Full Name",
        "Mobile Number",
        "Email Address",
      ],
    },
    {
      num: "02",
      title: "How We Use Your Information",
      intro: "We use your information to:",
      bullets: [
        "Contact you regarding your enquiry.",
        "Schedule appointments and consultations.",
        "Send quotations and order updates.",
        "Share new collections, exclusive offers, and promotions.",
        "Improve our customer experience.",
        "Respond to your requests and feedback.",
        "Comply with legal obligations.",
      ],
    },
    {
      num: "03",
      title: "Meta (Facebook & Instagram) Lead Ads",
      intro: "When you submit your information through our Meta Lead Ads, you consent to us using your details to:",
      bullets: [
        "Contact you via phone, WhatsApp, SMS, or email.",
        "Provide information about our products and services.",
        "Offer personalized recommendations.",
        "Send promotional communications, where permitted by law.",
      ],
      outro: "Your information is collected in accordance with Meta's applicable policies and this Privacy Policy.",
    },
    {
      num: "04",
      title: "Data Protection",
      paragraphs: [
        "We implement reasonable security measures to protect your personal information from unauthorized access, misuse, alteration, or disclosure.",
        "Only authorized personnel have access to customer information.",
      ],
    },
    {
      num: "05",
      title: "Information Sharing",
      paragraphs: [
        "We do not sell, rent, or trade your personal information.",
      ],
      intro: "We may share your information only with:",
      bullets: [
        "Payment service providers",
        "Courier and logistics partners",
        "IT and software service providers",
        "Government authorities when required by law",
      ],
    },
    {
      num: "06",
      title: "Cookies",
      intro: "Our website may use cookies to:",
      bullets: [
        "Improve website functionality",
        "Analyze visitor behavior",
        "Personalize your browsing experience",
        "Enhance website performance",
      ],
      outro: "You may disable cookies through your browser settings if you prefer.",
    },
    {
      num: "07",
      title: "Marketing Communications",
      intro: "By submitting your information, you agree that we may contact you regarding:",
      bullets: [
        "New arrivals",
        "Exclusive offers",
        "Wedding collections",
        "Seasonal promotions",
        "Appointment reminders",
        "Customer support",
      ],
      outro: "You may opt out of promotional communications at any time by contacting us or using the unsubscribe option where available.",
    },
    {
      num: "08",
      title: "Data Retention",
      intro: "We retain your information only for as long as necessary to:",
      bullets: [
        "Provide our services",
        "Maintain business records",
        "Fulfill legal and regulatory obligations",
        "Resolve disputes",
      ],
    },
    {
      num: "09",
      title: "Your Rights",
      intro: "You have the right to:",
      bullets: [
        "Request access to your personal information.",
        "Correct inaccurate information.",
        "Request deletion of your data, subject to legal requirements.",
        "Withdraw consent for marketing communications.",
      ],
      outro: "To exercise these rights, please contact us using the details below.",
    },
    {
      num: "10",
      title: "Third-Party Links",
      paragraphs: [
        "Our website or social media pages may contain links to third-party websites. We are not responsible for the privacy practices or content of those websites.",
      ],
    },
    {
      num: "11",
      title: "Children's Privacy",
      paragraphs: [
        "Our services are intended for individuals aged 18 years or older. We do not knowingly collect personal information from children.",
      ],
    },
    {
      num: "12",
      title: "Changes to This Privacy Policy",
      paragraphs: [
        "We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date.",
      ],
    },
  ];

  return (
    <main style={{ minHeight: '85vh', padding: '64px 24px 120px 24px', background: 'var(--color-canvas)', color: 'var(--color-dark)' }}>
      <div style={{ maxWidth: '880px', margin: '0 auto' }}>
        
        {/* Breadcrumb Tag */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            Legal &bull; Security &amp; Data Protection
          </span>
        </div>

        {/* Hero Title */}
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
            Privacy Policy
          </h1>
          <div style={{ width: '40px', height: '2px', background: '#1C1917', margin: '0 auto 16px auto' }} />
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', letterSpacing: '0.05em' }}>
            CLASSIC TRADING &bull; Shivaan Studio
          </span>
        </div>

        {/* Content Card */}
        <div style={{ 
          background: '#ffffff', 
          border: '1px solid var(--color-lines)', 
          borderRadius: '4px', 
          padding: '48px 40px', 
          boxShadow: '0 4px 24px rgba(0,0,0,0.02)' 
        }}>
          
          {/* Introduction Statement */}
          <div style={{ 
            background: 'var(--color-studio)', 
            padding: '24px 28px', 
            borderRadius: '4px', 
            borderLeft: '3px solid #1C1917',
            marginBottom: '36px' 
          }}>
            <p style={{ fontSize: '15px', lineHeight: '1.85', color: '#1C1917', margin: 0 }}>
              At <strong>CLASSIC TRADING</strong>, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and protect your information when you visit our website, interact with our social media pages, or submit your information through Meta (Facebook &amp; Instagram) Lead Ads.
            </p>
          </div>

          {/* 12 Core Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {sections.map((section, idx) => (
              <div 
                key={idx} 
                style={{ 
                  borderTop: '1px solid var(--color-lines)', 
                  paddingTop: '28px' 
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  <span style={{ 
                    minWidth: '28px', 
                    height: '28px', 
                    borderRadius: '50%', 
                    background: 'var(--color-studio)', 
                    border: '1px solid var(--color-lines)', 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: '11px', 
                    fontWeight: 600, 
                    color: '#1C1917',
                    flexShrink: 0
                  }}>
                    {section.num}
                  </span>
                  <h2 style={{ 
                    fontSize: '17px', 
                    fontWeight: 600, 
                    letterSpacing: '0.03em', 
                    color: '#1C1917', 
                    margin: 0 
                  }}>
                    {section.title}
                  </h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '42px' }}>
                  {section.paragraphs?.map((p, pIdx) => (
                    <p key={pIdx} style={{ fontSize: '14px', lineHeight: '1.75', color: '#4A4641', margin: 0 }}>
                      {p}
                    </p>
                  ))}

                  {section.intro && (
                    <p style={{ fontSize: '14px', lineHeight: '1.75', color: '#4A4641', margin: 0 }}>
                      {section.intro}
                    </p>
                  )}

                  {section.bullets && (
                    <ul style={{ listStyle: 'none', paddingLeft: 0, margin: '4px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', lineHeight: '1.6', color: '#4A4641' }}>
                          <span style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>&bull;</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.outro && (
                    <p style={{ fontSize: '14px', lineHeight: '1.75', color: '#4A4641', margin: 0 }}>
                      {section.outro}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {/* Section 13: Contact Us Card */}
            <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
                <span style={{ 
                  minWidth: '28px', 
                  height: '28px', 
                  borderRadius: '50%', 
                  background: 'var(--color-studio)', 
                  border: '1px solid var(--color-lines)', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '11px', 
                  fontWeight: 600, 
                  color: '#1C1917',
                  flexShrink: 0
                }}>
                  13
                </span>
                <h2 style={{ 
                  fontSize: '17px', 
                  fontWeight: 600, 
                  letterSpacing: '0.03em', 
                  color: '#1C1917', 
                  margin: 0 
                }}>
                  Contact Us
                </h2>
              </div>

              <div style={{ 
                background: 'var(--color-studio)', 
                border: '1px solid var(--color-lines)', 
                borderRadius: '4px', 
                padding: '28px', 
                marginLeft: '42px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}>
                <div>
                  <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Registered Entity
                  </span>
                  <strong style={{ fontSize: '16px', color: '#1C1917' }}>CLASSIC TRADING</strong>
                </div>

                <div>
                  <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Registered Address
                  </span>
                  <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#1C1917', margin: 0 }}>
                    Shop No 14 Hariom Market, Nagar Nigam Ke Pass, Marhatal, Jabalpur, Madhya Pradesh - 482002
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', paddingTop: '8px', borderTop: '1px solid var(--color-lines)' }}>
                  <div>
                    <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                      Phone / WhatsApp
                    </span>
                    <a href="tel:+918889220033" style={{ fontSize: '14px', fontWeight: 600, color: '#1C1917', textDecoration: 'none' }}>
                      +91 8889220033
                    </a>
                  </div>

                  <div>
                    <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                      Email
                    </span>
                    <a href="mailto:shivan.stitch@gmail.com" style={{ fontSize: '14px', fontWeight: 600, color: '#1C1917', textDecoration: 'none' }}>
                      shivan.stitch@gmail.com
                    </a>
                  </div>

                  <div>
                    <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                      Official Portal
                    </span>
                    <a href="https://luxe.shivanstitchandstyle.com" target="_blank" rel="noopener noreferrer" style={{ fontSize: '14px', fontWeight: 600, color: '#1C1917', textDecoration: 'none' }}>
                      luxe.shivanstitchandstyle.com &rarr;
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Footer Navigation */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '48px', flexWrap: 'wrap' }}>
          <Link href="/" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            &larr; Back to Boutique
          </Link>
          <span style={{ color: 'var(--color-lines)' }}>&bull;</span>
          <Link href="/pages/shipping" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Shipping &amp; Return Policy
          </Link>
          <span style={{ color: 'var(--color-lines)' }}>&bull;</span>
          <Link href="/contact" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Contact Us
          </Link>
        </div>

      </div>
    </main>
  );
}
