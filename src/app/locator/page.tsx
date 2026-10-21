"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function StoreLocatorPage() {
  const [activeCity, setActiveCity] = useState<'all' | 'jabalpur' | 'delhi' | 'mumbai' | 'bengaluru'>('all');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpEmail) {
      toast.error("Please provide an email address.");
      return;
    }
    setIsSubscribing(true);
    setTimeout(() => {
      setIsSubscribing(false);
      toast.success("You are now registered for private trunk show invitations.");
      setRsvpEmail('');
    }, 600);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText("H no. 56/57 Vatsala Hills Gate No.1, Sainik Society, Shakti Nagar, Jabalpur, Madhya Pradesh 482001, India");
    toast.success("Flagship atelier address copied to clipboard!");
  };

  return (
    <main style={{ minHeight: '85vh', background: 'var(--color-canvas)', padding: '64px 24px 120px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* Breadcrumb Header */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            The Brand &bull; Store Locator &amp; Atelier
          </span>
        </div>

        {/* Hero Title */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h1 style={{ fontFamily: "'Bodoni Moda', 'Instrument Serif', Georgia, serif", fontSize: 'clamp(36px, 5.5vw, 64px)', fontWeight: 400, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '16px', color: '#1C1917' }}>
            Store Locator &amp; Atelier
          </h1>
          <div style={{ width: '40px', height: '2px', background: '#1C1917', margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', maxWidth: '680px', margin: '0 auto', lineHeight: '1.75' }}>
            Experience the tactile artistry, sculptural silhouettes, and personalized tailoring of Shivaan. Visit our Flagship Central Atelier or reserve a private consultation at our seasonal metro trunk shows.
          </p>
        </div>

        {/* City Filter Tabs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '48px' }}>
          {[
            { id: 'all', label: 'All Destinations' },
            { id: 'jabalpur', label: 'Flagship Atelier (HQ)' },
            { id: 'delhi', label: 'New Delhi (Trunk Show)' },
            { id: 'mumbai', label: 'Mumbai (Private Salon)' },
            { id: 'bengaluru', label: 'Bengaluru (Preview)' },
          ].map((city) => (
            <button
              key={city.id}
              onClick={() => setActiveCity(city.id as any)}
              style={{
                background: activeCity === city.id ? 'var(--color-dark)' : '#ffffff',
                color: activeCity === city.id ? '#ffffff' : 'var(--color-dark)',
                border: '1px solid var(--color-lines)',
                padding: '10px 20px',
                fontSize: '12px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {city.label}
            </button>
          ))}
        </div>

        {/* Main Content Layout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>

          {/* Featured Flagship Atelier Card */}
          {(activeCity === 'all' || activeCity === 'jabalpur') && (
            <div style={{ background: '#ffffff', borderRadius: '4px', border: '1px solid var(--color-lines)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ padding: '32px 36px', borderBottom: '1px solid var(--color-lines)', background: 'var(--color-studio)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <div>
                  <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Permanent Flagship &bull; Design HQ
                  </span>
                  <h2 style={{ fontSize: '24px', fontWeight: 500, letterSpacing: '0.04em', margin: 0 }}>
                    Central Design Atelier &amp; Showroom
                  </h2>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#ffffff', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--color-lines)', fontSize: '12px', fontWeight: 500 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
                  Open For Appointments
                </div>
              </div>

              <div style={{ padding: '40px 36px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
                {/* Location & Contact Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
                      Physical Address
                    </span>
                    <p style={{ fontSize: '15px', lineHeight: '1.8', color: 'var(--color-dark)', margin: 0 }}>
                      H no. 56/57 Vatsala Hills Gate No.1<br />
                      Sainik Society, Shakti Nagar<br />
                      Jabalpur, Madhya Pradesh 482001<br />
                      India
                    </p>
                  </div>

                  <div>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
                      Atelier Hours
                    </span>
                    <p style={{ fontSize: '14px', lineHeight: '1.7', color: 'var(--color-dark)', margin: 0 }}>
                      <strong>Monday &ndash; Saturday:</strong> 11:00 AM &ndash; 8:00 PM IST<br />
                      <strong>Sunday:</strong> Exclusively by VIP Appointment
                    </p>
                  </div>

                  <div>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
                      Direct Atelier Line
                    </span>
                    <a href="tel:+919424395611" style={{ fontSize: '15px', color: 'var(--color-dark)', fontWeight: 500, textDecoration: 'none' }}>
                      +91 94243 95611
                    </a>
                  </div>
                </div>

                {/* Services & Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px', background: 'var(--color-canvas)', padding: '28px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
                  <div>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '14px' }}>
                      Available Atelier Experiences
                    </span>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: 'var(--color-dark)' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--color-text-secondary)' }}>&bull;</span>
                        Bespoke Made-to-Measure &amp; Posture Fitting
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--color-text-secondary)' }}>&bull;</span>
                        Ready-to-Wear Archive Viewing &amp; Try-ons
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--color-text-secondary)' }}>&bull;</span>
                        Heritage Fabric &amp; Raw Silk Consultation
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--color-text-secondary)' }}>&bull;</span>
                        Groom &amp; Occasion Wardrobe Masterplan
                      </li>
                    </ul>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    <Link
                      href="/contact"
                      className="btn-primary"
                      style={{ padding: '14px 28px', fontSize: '11px', letterSpacing: '0.12em', textDecoration: 'none' }}
                    >
                      BOOK PRIVATE FITTING
                    </Link>
                    <button
                      onClick={copyAddress}
                      style={{
                        padding: '14px 22px',
                        fontSize: '11px',
                        letterSpacing: '0.12em',
                        border: '1px solid var(--color-dark)',
                        background: 'transparent',
                        color: 'var(--color-dark)',
                        textTransform: 'uppercase',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      COPY ADDRESS
                    </button>
                    <a
                      href="https://maps.google.com/?q=Vatsala+Hills+Sainik+Society+Shakti+Nagar+Jabalpur"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '14px 22px',
                        fontSize: '11px',
                        letterSpacing: '0.12em',
                        border: '1px solid var(--color-lines)',
                        background: '#ffffff',
                        color: 'var(--color-dark)',
                        textTransform: 'uppercase',
                        textDecoration: 'none',
                        borderRadius: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      GOOGLE MAPS &rarr;
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Seasonal Trunk Shows & Metro Pop-ups */}
          {(activeCity === 'all' || activeCity !== 'jabalpur') && (
            <div>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
                  By Appointment &bull; Seasonal Roadshow
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: 400, letterSpacing: '0.06em', textTransform: 'uppercase', margin: 0 }}>
                  Metro Trunk Shows &amp; Private Suites
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                
                {/* Delhi Suite */}
                {(activeCity === 'all' || activeCity === 'delhi') && (
                  <div style={{ background: '#ffffff', padding: '32px', borderRadius: '4px', border: '1px solid var(--color-lines)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                          New Delhi
                        </span>
                        <span style={{ fontSize: '11px', background: 'var(--color-studio)', padding: '4px 10px', borderRadius: '12px', color: 'var(--color-dark)', fontWeight: 500 }}>
                          Seasonal RSVP
                        </span>
                      </div>
                      <h4 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '10px' }}>
                        The Diplomatic Salon
                      </h4>
                      <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)', margin: 0 }}>
                        Private penthouse suite showcase featuring our latest couture bandhgalas, tuxedos, and silk accessories.
                      </p>
                    </div>
                    <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--color-dark)', fontWeight: 500 }}>Central Delhi</span>
                      <Link href="/contact" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 600 }}>
                        REQUEST ACCESS &rarr;
                      </Link>
                    </div>
                  </div>
                )}

                {/* Mumbai Suite */}
                {(activeCity === 'all' || activeCity === 'mumbai') && (
                  <div style={{ background: '#ffffff', padding: '32px', borderRadius: '4px', border: '1px solid var(--color-lines)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                          Mumbai
                        </span>
                        <span style={{ fontSize: '11px', background: 'var(--color-studio)', padding: '4px 10px', borderRadius: '12px', color: 'var(--color-dark)', fontWeight: 500 }}>
                          By Invitation
                        </span>
                      </div>
                      <h4 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '10px' }}>
                        Coastal Occasion Suite
                      </h4>
                      <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)', margin: 0 }}>
                        Dedicated groom consultation, lightweight occasion weaves, and custom wedding party fitments.
                      </p>
                    </div>
                    <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--color-dark)', fontWeight: 500 }}>BKC / Bandra West</span>
                      <Link href="/contact" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 600 }}>
                        REQUEST ACCESS &rarr;
                      </Link>
                    </div>
                  </div>
                )}

                {/* Bengaluru Suite */}
                {(activeCity === 'all' || activeCity === 'bengaluru') && (
                  <div style={{ background: '#ffffff', padding: '32px', borderRadius: '4px', border: '1px solid var(--color-lines)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                          Bengaluru
                        </span>
                        <span style={{ fontSize: '11px', background: 'var(--color-studio)', padding: '4px 10px', borderRadius: '12px', color: 'var(--color-dark)', fontWeight: 500 }}>
                          VIP Preview
                        </span>
                      </div>
                      <h4 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '10px' }}>
                        The Modernist Atelier
                      </h4>
                      <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)', margin: 0 }}>
                        Contemporary casuals, transitional workwear, and minimalist tailored jackets for the modern gentleman.
                      </p>
                    </div>
                    <div style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--color-dark)', fontWeight: 500 }}>Indiranagar</span>
                      <Link href="/contact" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 600 }}>
                        REQUEST ACCESS &rarr;
                      </Link>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Traveling Master Tailor Service Banner */}
          <div style={{ background: 'var(--color-studio)', padding: '44px 36px', borderRadius: '4px', border: '1px solid var(--color-lines)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
                Pan-India &bull; Private Doorstep Service
              </span>
              <h3 style={{ fontSize: '22px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '12px' }}>
                Traveling Bespoke Concierge
              </h3>
              <p style={{ fontSize: '14px', lineHeight: '1.75', color: 'var(--color-dark)', margin: 0 }}>
                Planning a wedding or requiring an extensive bespoke capsule? Our master tailors and personal stylists travel directly to your residence or private suite anywhere in India.
              </p>
            </div>
            <div style={{ textAlign: 'left' }}>
              <Link
                href="/contact"
                className="btn-primary"
                style={{ padding: '16px 36px', fontSize: '11px', letterSpacing: '0.15em', display: 'inline-block' }}
              >
                REQUEST TRAVELING CONCIERGE
              </Link>
            </div>
          </div>

          {/* Trunk Show Alert Subscription */}
          <div style={{ background: '#ffffff', padding: '44px 36px', borderRadius: '4px', border: '1px solid var(--color-lines)', textAlign: 'center' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '10px' }}>
              Exclusive Alerts
            </span>
            <h3 style={{ fontSize: '20px', fontWeight: 400, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>
              Get Notified of Upcoming Pop-Up Salons
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '520px', margin: '0 auto 28px auto', lineHeight: '1.7' }}>
              Subscribe to receive private invitations, RSVP access, and secret coordinate drops for future trunk shows in your city.
            </p>
            
            <form onSubmit={handleRsvpSubmit} style={{ maxWidth: '440px', margin: '0 auto', display: 'flex', gap: '8px' }}>
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={rsvpEmail}
                onChange={(e) => setRsvpEmail(e.target.value)}
                style={{ flex: 1, padding: '14px 18px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '4px', fontSize: '13px', outline: 'none' }}
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="btn-primary"
                style={{ padding: '14px 24px', fontSize: '11px', letterSpacing: '0.12em' }}
              >
                {isSubscribing ? 'JOINING...' : 'NOTIFY ME'}
              </button>
            </form>
          </div>

        </div>

      </div>
    </main>
  );
}
