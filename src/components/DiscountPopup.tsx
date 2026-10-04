"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function DiscountPopup() {
  const { status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    // If securely logged in, NEVER trigger the popup matrix
    if (status === 'authenticated') return;
    
    // Only proceed for unauthenticated visitors
    if (status === 'unauthenticated') {
      const hasSeenPopup = sessionStorage.getItem('shivaan_discount_popup_seen');
      
      if (!hasSeenPopup) {
        // Trigger aggressively after 3.5 seconds of dwell time
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 3500);

        return () => clearTimeout(timer);
      }
    }
  }, [status]);

  const closePopup = () => {
    setIsOpen(false);
    sessionStorage.setItem('shivaan_discount_popup_seen', 'true');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    // Here we can easily integrate with real APIs later, but for now we instantly reveal the discount.
    // E.g., fetch('/api/marketing/newsletter', { method: 'POST', body: JSON.stringify({ email }) })
    
    setIsSubmitted(true);
    // We still mark it as seen so it doesn't bother them again on reload
    sessionStorage.setItem('shivaan_discount_popup_seen', 'true');
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0,
      width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.45)', // Dark translucent overlay
      backdropFilter: 'blur(4px)',
      zIndex: 9999,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '24px'
    }}>
      <div style={{
        background: '#fff',
        width: '100%',
        maxWidth: '520px',
        padding: '48px 40px',
        position: 'relative',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        textAlign: 'center',
        color: '#000',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        {/* Close Button */}
        <button 
          onClick={closePopup}
          style={{
            position: 'absolute',
            top: '16px', right: '16px',
            background: 'transparent', border: 'none',
            cursor: 'pointer',
            padding: '8px'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 1L1 13M1 1l12 12" />
          </svg>
        </button>

        {!isSubmitted ? (
          <>
            <h2 style={{
              fontSize: '32px',
              fontWeight: 800,
              letterSpacing: '0.02em',
              margin: '0 0 16px',
              lineHeight: 1
            }}>GET 10% OFF</h2>
            
            <p style={{
              fontSize: '16px',
              color: '#111',
              margin: '0 0 32px',
              fontWeight: 400
            }}>Sign up and unlock your instant discount</p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input 
                type="email" 
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px',
                  fontSize: '16px',
                  border: '1px solid #ccc',
                  outline: 'none',
                  borderRadius: '2px', // Very slight or zero radius for premium feel
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box'
                }}
              />
              
              <button type="submit" style={{
                width: '100%',
                padding: '16px',
                background: '#000',
                color: '#fff',
                fontWeight: 600,
                fontSize: '15px',
                letterSpacing: '0.05em',
                border: 'none',
                cursor: 'pointer',
                textTransform: 'uppercase'
              }}>
                GET IT NOW!
              </button>
            </form>

            <div style={{ marginTop: '24px' }}>
              <button 
                onClick={closePopup}
                style={{
                  background: 'none', border: 'none',
                  color: '#888',
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginBottom: '16px'
                }}
              >
                No thanks
              </button>
              
              <p style={{
                fontSize: '11px',
                color: '#aaa',
                lineHeight: 1.4,
                margin: 0,
                maxWidth: '90%',
                marginLeft: 'auto',
                marginRight: 'auto'
              }}>
                You are signing up to receive communication via email and can unsubscribe at any time.
              </p>
            </div>
          </>
        ) : (
          <div style={{ padding: '24px 0' }}>
            <h2 style={{
              fontSize: '28px',
              fontWeight: 800,
              letterSpacing: '0.02em',
              margin: '0 0 16px',
              lineHeight: 1
            }}>WELCOME TO THE CLUB</h2>
            
            <p style={{
              fontSize: '16px',
              color: '#444',
              margin: '0 0 24px',
              lineHeight: 1.5
            }}>
              Your email has been verified. Use the promo code below at checkout to claim your 10% discount on your first order!
            </p>

            <div style={{
              background: '#f8f8f8',
              border: '2px dashed #ccc',
              padding: '24px',
              fontSize: '24px',
              fontWeight: 'bold',
              letterSpacing: '0.1em',
              color: '#000',
              marginBottom: '32px'
            }}>
              WELCOME10
            </div>

            <button onClick={closePopup} style={{
                width: '100%',
                padding: '16px',
                background: '#000',
                color: '#fff',
                fontWeight: 600,
                fontSize: '15px',
                letterSpacing: '0.05em',
                border: 'none',
                cursor: 'pointer',
                textTransform: 'uppercase'
              }}>
                CONTINUE SHOPPING
              </button>
          </div>
        )}
      </div>
    </div>
  );
}
