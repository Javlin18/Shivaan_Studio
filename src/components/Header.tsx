"use client";

import { useState, useEffect } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useSession, signOut } from 'next-auth/react';
import SearchOverlay from './SearchOverlay';

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { cartItems, setIsCartOpen } = useCart();
  const { data: session } = useSession();
  const [accountHover, setAccountHover] = useState(false);
  const [hideHeader, setHideHeader] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 120 && currentScrollY > lastScrollY) {
        setHideHeader(true);
      } else {
        setHideHeader(false);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const linkStyle = {};

  return (
    <>
      <header 
        className={isHome ? "header-transparent" : "header-light"}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          zIndex: 1000,
          transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          transform: hideHeader ? 'translateY(-100%)' : 'translateY(0)'
        }}
      >
      <div className="header-main">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* Mobile Hamburger */}
          <button className="mobile-only" onClick={() => setIsMobileMenuOpen(true)} style={{ padding: '8px 8px 8px 0', background: 'transparent', border: 'none', cursor: 'pointer' }}>
            <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px' }}><path d="M4 12h16M4 6h16M4 18h16"/></svg>
          </button>
          
          {/* Desktop Links */}
          <nav className="nav-links hide-on-mobile" style={{ display: 'flex', gap: '32px' }}>
            <Link href="/catalog?category=Bespoke" style={linkStyle}>BESPOKE SUITS</Link>
            <Link href="/catalog?category=Sherwani" style={linkStyle}>SHERWANIS</Link>
            <Link href="/catalog?category=Tuxedo" style={linkStyle}>TUXEDOS</Link>
            <Link href="/catalog?category=Bandhgala" style={linkStyle}>BANDHGALAS</Link>
          </nav>
        </div>
        
        <Link href="/" className="logo">
          shivaan
        </Link>
        
        <div className="icon-links" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Animated Expandable Search Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: isSearchOpen ? (isHome && !hideHeader && window.scrollY <= 120 ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.06)') : 'transparent',
            borderRadius: '24px',
            width: isSearchOpen ? (typeof window !== 'undefined' && window.innerWidth < 400 ? '160px' : '200px') : '24px',
            height: '36px',
            transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            overflow: 'hidden',
            paddingLeft: isSearchOpen ? '10px' : '0'
          }}>
            <button onClick={() => setIsSearchOpen(!isSearchOpen)} style={{ padding: 0, height: '24px', background: 'transparent', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
              <svg style={{ width: '24px', height: '24px' }} viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
            </button>
            <form onSubmit={(e) => { e.preventDefault(); const val = (e.target as any).elements.q.value; if(val) window.location.href = `/catalog?category=${val}`; }} style={{ flexGrow: 1, height: '100%', display: 'flex' }}>
              <input 
                name="q"
                type="text" 
                placeholder="Search..."
                autoFocus={isSearchOpen}
                onBlur={() => { /* optional close if empty */ }}
                style={{ 
                  background: 'transparent', border: 'none', outline: 'none', width: '100%', height: '100%', paddingLeft: '8px',
                  opacity: isSearchOpen ? 1 : 0, transition: 'opacity 0.2s 0.1s',
                  fontSize: '13px'
                }} 
              />
            </form>
          </div>
          
          {/* Wishlist - Always visible */}
          <Link href="/account#wishlist">
            <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </Link>
          
          {/* Account */}
          <div style={{ position: 'relative' }} onMouseEnter={() => setAccountHover(true)} onMouseLeave={() => setAccountHover(false)}>
            <button 
              onClick={(e) => {
                 e.preventDefault();
                 setAccountHover(!accountHover);
              }} 
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0', background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit' }}
            >
              <svg viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
            
            {session && accountHover && (
              <div style={{ position: 'absolute', top: '100%', right: '-20px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '8px', padding: '24px', width: '250px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
                <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, borderBottom: '1px solid var(--color-lines)', paddingBottom: '16px', marginBottom: '8px', color: 'var(--color-text-secondary)' }}>My Account</p>
                <a href="/account#profile" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>My Profile</a>
                <a href="/account#orders" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Order History</a>
                <a href="/account#wishlist" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Wishlist</a>
                <a href="/account#recommendations" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Recommendations</a>
                <a href="/account#returns" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Returns</a>
                <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--color-lines)' }}>
                  <button onClick={() => signOut({ callbackUrl: '/' })} style={{ fontSize: '11px', color: 'var(--color-text-secondary)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
            
            {!session && accountHover && (
              <div style={{ position: 'absolute', top: '100%', right: '-20px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '8px', padding: '24px 16px', width: '240px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
                <Link href="/register" style={{ display: 'block', padding: '14px', background: 'var(--color-dark)', color: 'var(--color-canvas)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none', fontWeight: 500 }}>Register</Link>
                <div style={{ textAlign: 'center' }}>
                  <Link href="/login" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none', borderBottom: '1px solid var(--color-dark)', paddingBottom: '2px' }}>
                    Have An Account? Sign-In
                  </Link>
                </div>
              </div>
            )}
          </div>
          {/* Cart */}
          <button onClick={() => setIsCartOpen(true)} style={{ position: 'relative' }}>
            <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            {cartItems.length > 0 && (
              <span style={{ position: 'absolute', bottom: -6, right: -6, background: 'var(--color-dark)', color: 'var(--color-canvas)', fontSize: '9px', width: '14px', height: '14px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cartItems.length}
              </span>
            )}
          </button>
        </div>
      </div>
      </header>
      {/* Invisible Spacer bounding box for light-mode pages matched precisely to 56px explicit visual header height */}
      {!isHome && <div style={{ height: '56px', width: '100%' }} />}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(12, 12, 12, 0.85)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', display: 'flex', flexDirection: 'column', animation: 'cinematicFadeInUp 0.3s ease forwards' }}>

          {/* Close Button */}
          <div style={{ position: 'relative', zIndex: 2, padding: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={() => setIsMobileMenuOpen(false)} style={{ padding: '8px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-canvas)" strokeWidth="1"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          
          <div style={{ position: 'relative', zIndex: 2, flex: 1, padding: '48px 32px 32px 32px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
            
            {/* Primary Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <Link href="/catalog" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                MENSWEAR
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
              <Link href="/catalog?category=Bespoke" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                BESPOKE SUITS
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
              <Link href="/catalog?category=Sherwani" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                SHERWANIS
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
              <Link href="/catalog?category=Tuxedo" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                TUXEDOS
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
            </div>

            {/* Utility Nav */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <Link href="/account#wishlist" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                WISHLIST
              </Link>
              <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                ACCOUNT
              </Link>
              <a href="tel:+919999999999" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em', textDecoration: 'none' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                PHONE
              </a>
              <a href="https://wa.me/919999999999" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em', textDecoration: 'none' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                WHATSAPP
              </a>
            </div>

            {/* Floating WhatsApp Bubble */}
            <a href="https://wa.me/919999999999" style={{ position: 'absolute', bottom: '32px', right: '32px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-canvas)" strokeWidth="1.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
