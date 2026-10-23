"use client";

import React, { useState } from 'react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Bespoke Styling Appointment',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    // Simulate immediate smooth concierge reception
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSubmitting(false);
    toast.success("Message received. Our studio concierge will contact you within 24 hours.");
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: 'Bespoke Styling Appointment',
      message: '',
    });
  };

  return (
    <main style={{ minHeight: '85vh', background: 'var(--color-canvas)', padding: '64px 24px 120px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* Breadcrumb Header */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            The Brand &bull; Contact Us
          </span>
        </div>

        {/* Hero Title */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h1 style={{ fontFamily: "'Bodoni Moda', 'Instrument Serif', Georgia, serif", fontSize: 'clamp(36px, 5.5vw, 64px)', fontWeight: 400, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '16px', color: '#1C1917' }}>
            Contact Us
          </h1>
          <div style={{ width: '40px', height: '2px', background: '#1C1917', margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', maxWidth: '640px', margin: '0 auto', lineHeight: '1.7' }}>
            For bespoke styling appointments, made-to-measure orders, or private inquiries, our studio team is always at your service.
          </p>
        </div>

        {/* Two Column Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'start' }}>
          
          {/* Left Column: Direct Studio Information */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Studio Headquarters */}
            <div style={{ background: '#ffffff', padding: '36px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
              <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
                Address
              </span>
              <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.05em', marginBottom: '16px' }}>
                Shivaan Studio
              </h3>
              <p style={{ fontSize: '14px', lineHeight: '1.8', color: 'var(--color-dark)', margin: 0 }}>
                Shop No 14 Hariom Market<br />
                Nagar Nigam Ke Pass, Marhatal<br />
                Jabalpur, Madhya Pradesh - 482002
              </p>
            </div>

            {/* Direct Lines & Concierge */}
            <div style={{ background: 'var(--color-studio)', padding: '36px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
              <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
                Direct Communication
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Email
                  </span>
                  <a href="mailto:shivan.stitch@gmail.com" style={{ fontSize: '15px', color: 'var(--color-dark)', fontWeight: 500, textDecoration: 'none' }}>
                    shivan.stitch@gmail.com
                  </a>
                </div>

                <div>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                    WhatsApp &amp; Phone Concierge
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
                    <a href="tel:+919179794447" style={{ fontSize: '15px', color: 'var(--color-dark)', fontWeight: 500, textDecoration: 'none' }}>
                      +91 91797 94447
                    </a>
                    <a href="https://wa.me/919179794447" target="_blank" rel="noopener noreferrer" style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-dark)', textDecoration: 'underline', textUnderlineOffset: '3px', fontWeight: 500 }}>
                      WhatsApp ↗
                    </a>
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Concierge Hours
                  </span>
                  <p style={{ fontSize: '13px', color: 'var(--color-dark)', margin: 0 }}>
                    Monday – Saturday: 10:00 AM – 8:00 PM IST
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Inquiry Form */}
          <div style={{ background: '#ffffff', padding: '40px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Send an Inquiry
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '32px' }}>
              Fill in your details below and our personal stylist will get in touch with you shortly.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--color-dark)' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kabir Mehta"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '14px 16px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '4px', fontSize: '14px', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--color-dark)' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="client@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={{ width: '100%', padding: '14px 16px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '4px', fontSize: '14px', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--color-dark)' }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    style={{ width: '100%', padding: '14px 16px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '4px', fontSize: '14px', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--color-dark)' }}>
                  Inquiry Purpose
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  style={{ width: '100%', padding: '14px 16px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '4px', fontSize: '14px', outline: 'none' }}
                >
                  <option value="Bespoke Styling Appointment">Bespoke Styling Appointment</option>
                  <option value="Order &amp; Fitting Assistance">Order &amp; Fitting Assistance</option>
                  <option value="Bridal &amp; Occasion Wardrobe">Groom &amp; Occasion Wardrobe</option>
                  <option value="Press &amp; Collaborations">Press &amp; Collaborations</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--color-dark)' }}>
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about the occasion, fit preferences, or any specific pieces you are interested in..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={{ width: '100%', padding: '14px 16px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '4px', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
                style={{ padding: '18px 36px', textAlign: 'center', letterSpacing: '0.15em', fontSize: '12px', marginTop: '8px', opacity: isSubmitting ? 0.7 : 1 }}
              >
                {isSubmitting ? "TRANSMITTING..." : "SUBMIT INQUIRY"}
              </button>
            </form>
          </div>

        </div>

      </div>
    </main>
  );
}
